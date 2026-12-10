#!/usr/bin/env node
// One job at a time on a shared, breakable resource (a GPU rack, a device, a paid API).
// /devkit:mode copies this file to <project>/.claude/hooks/ when the owner asks for it.
//
//   check                       PreToolUse hook. Refuses a guarded command unless it goes through `run`.
//   run <name> -- "<command>"   Takes the lock, runs the command, releases the lock when it ends.
//   status                      Shows who holds which lock.
//
// Guarded commands are listed in <project>/.claude/resource-locks.json:
//   [{ "name": "gpu", "match": "train\\.py|vllm serve", "why": "docs/LESSONS.md, lesson 1" }]
// `match` is a regular expression, tested against the whole command line, ignoring case.
//
// shortcut: this stops accidents, not evasion. A guarded command hidden inside a script file, or
// chained after a wrapped one, is not seen. It also only sees commands Claude runs in this project.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const project = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const configPath = path.join(project, '.claude', 'resource-locks.json');
const lockPath = (name) => path.join(project, '.claude', 'locks', `${name}.lock`);
const SELF = /resource-lock\.mjs["']?\s+run\s+["']?([\w.-]+)/;

function resources() {
  if (!fs.existsSync(configPath)) return [];
  const list = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  if (!Array.isArray(list)) throw new Error('it must be a list');
  return list.map((r) => {
    if (!/^[\w.-]+$/.test(r.name || '')) throw new Error(`bad name: ${JSON.stringify(r.name)}`);
    return { ...r, re: new RegExp(r.match, 'i') };
  });
}

function alive(pid) {
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

function holder(name) {
  try { return JSON.parse(fs.readFileSync(lockPath(name), 'utf8')); } catch { return null; }
}

const [mode, ...rest] = process.argv.slice(2);

if (mode === 'check') {
  let command = '';
  try { command = JSON.parse(fs.readFileSync(0, 'utf8')).tool_input?.command || ''; } catch {}
  let list;
  try { list = resources(); } catch (e) {
    // A broken list would silently guard nothing, so it blocks until it is fixed (the Edit tool still works).
    console.error(`Resource lock: .claude/resource-locks.json cannot be read (${e.message}). Fix the file; commands are blocked until then.`);
    process.exit(2);
  }
  const wrapped = command.match(SELF)?.[1];
  for (const r of list) {
    if (!r.re.test(command) || wrapped === r.name) continue;
    console.error(
      `Resource lock: this command uses "${r.name}", which takes one job at a time${r.why ? ` (${r.why})` : ''}.\n` +
      `Run it as: node .claude/hooks/resource-lock.mjs run ${r.name} -- "<the command>"\n` +
      `If the lock is held, wait for that job to end. Do not work around the lock.`);
    process.exit(2);
  }
  process.exit(0);
}

if (mode === 'status') {
  const names = resources().map((r) => r.name);
  if (!names.length) console.log('no guarded resources');
  for (const n of names) {
    const h = holder(n);
    console.log(h && alive(h.pid) ? `${n}: held since ${h.since} by pid ${h.pid}: ${h.command}` : `${n}: free`);
  }
  process.exit(0);
}

if (mode === 'run') {
  const name = rest[0];
  const sep = rest.indexOf('--');
  const command = sep === -1 ? '' : rest.slice(sep + 1).join(' ');
  if (!name || !command) { console.error('usage: resource-lock.mjs run <name> -- "<command>"'); process.exit(1); }
  if (!resources().some((r) => r.name === name)) { console.error(`Resource lock: "${name}" is not in .claude/resource-locks.json`); process.exit(1); }
  const file = lockPath(name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const mine = JSON.stringify({ pid: process.pid, since: new Date().toISOString(), command });
  for (let attempt = 0; ; attempt++) {
    try { fs.writeFileSync(file, mine, { flag: 'wx' }); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      const h = holder(name);
      if (attempt === 0 && (!h || !alive(h.pid))) { fs.rmSync(file, { force: true }); continue; } // left by a job that died
      console.error(`Resource lock: "${name}" is held since ${h?.since} by pid ${h?.pid}: ${h?.command}\nOne job at a time. Wait for it to end, then try again.`);
      process.exit(3);
    }
  }
  const release = () => { if (holder(name)?.pid === process.pid) fs.rmSync(file, { force: true }); };
  process.on('exit', release);
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(130));
  // shortcut: from Git Bash the command runs in bash; from PowerShell or cmd it runs in cmd.exe, so keep it to one plain command there.
  const child = spawn(command, { shell: process.env.SHELL || true, stdio: 'inherit', cwd: process.cwd() });
  child.on('exit', (code, signal) => process.exit(signal ? 1 : code ?? 1));
  child.on('error', (e) => { console.error(`Resource lock: could not start the command: ${e.message}`); process.exit(1); });
} else {
  console.error('usage: resource-lock.mjs check | run <name> -- "<command>" | status');
  process.exit(1);
}
