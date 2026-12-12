// Whether this project's Claude memory is due for a tidy. Used by the session-start hook; reads only.
// Claude Code keeps auto memory in <config>/projects/<project>/memory: a MEMORY.md index, loaded at the
// start of every session up to 200 lines or 25 KB, and one file per memory.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DAYS = Number(process.env.DEVKIT_MEMORY_DAYS) > 0 ? Number(process.env.DEVKIT_MEMORY_DAYS) : 30;
const MIN_FILES = 5;                 // below this there is nothing worth a pass
const NEAR_LINES = 150, NEAR_BYTES = 20000; // close to Claude Code's 200-line and 25 KB read limits

const claudeDir = () => process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
export const projectKey = (dir) => path.resolve(dir).replace(/[^A-Za-z0-9]/g, '-');

export function memoryDir(projectDir) {
  try {
    const custom = JSON.parse(fs.readFileSync(path.join(claudeDir(), 'settings.json'), 'utf8')).autoMemoryDirectory;
    if (typeof custom === 'string' && custom) return custom.replace(/^~(?=$|[\\/])/, os.homedir());
  } catch {}
  return path.join(claudeDir(), 'projects', projectKey(projectDir), 'memory');
}

export const tidyStamp = (dataDir, projectDir) => path.join(dataDir, 'memory-tidy', projectKey(projectDir));

// -> a one-line reason, or '' when nothing is due.
export function memoryDue(projectDir, dataDir) {
  const dir = memoryDir(projectDir);
  let names;
  try { names = fs.readdirSync(dir).filter((n) => n.endsWith('.md')); } catch { return ''; }
  const files = names.filter((n) => n !== 'MEMORY.md');
  let index = '';
  try { index = fs.readFileSync(path.join(dir, 'MEMORY.md'), 'utf8'); } catch {}

  const reasons = [];
  const lines = index.split('\n').filter((l) => l.trim()).length;
  if (lines >= NEAR_LINES || Buffer.byteLength(index) >= NEAR_BYTES) {
    reasons.push(`its index is ${lines} lines, close to the limit past which Claude Code stops loading it`);
  }
  const linked = new Set([...index.matchAll(/\]\(([^)]+\.md)\)/g)].map((m) => path.basename(m[1])));
  const unlisted = files.filter((f) => !linked.has(f)).length;
  const missing = [...linked].filter((f) => !files.includes(f)).length;
  if (unlisted || missing) reasons.push(`its index and files disagree (${unlisted} not listed, ${missing} listed but missing)`);

  if (files.length >= MIN_FILES) {
    let last = NaN;
    try { last = Date.parse(fs.readFileSync(tidyStamp(dataDir, projectDir), 'utf8').trim()); } catch {}
    const age = Number.isFinite(last) ? (Date.now() - last) / 86400000 : Infinity;
    if (age >= DAYS) reasons.push(age === Infinity ? `${files.length} memories have never been reviewed` : `${files.length} memories were last reviewed ${Math.floor(age)} days ago`);
  }
  return reasons.length ? reasons.join('; ') : '';
}
