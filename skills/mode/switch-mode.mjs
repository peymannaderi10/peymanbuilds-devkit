#!/usr/bin/env node
// Switches a project between the devkit's two modes.
//   node switch-mode.mjs hitl|auto|status [projectDir]
//   node switch-mode.mjs ui web|taste|both|off [projectDir]      (see the end of this file)
//   node switch-mode.mjs agents [same|<model alias>] [projectDir] (see the end of this file)
// It does two things and nothing else:
//   1. sets the mode's blocked skills in <project>/.claude/settings.local.json
//   2. replaces the mode block in <project>/CLAUDE.md with the mode's template
// Every plugin stays on in both modes, so nothing needs reloading.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'devkit');
const START = '<!-- DEVKIT-MODE:START -->';
const END = '<!-- DEVKIT-MODE:END -->';

const argv = process.argv.slice(2);
const KNOWN = ['same', 'fable', 'opus', 'sonnet', 'haiku'];
const agentsShow = argv[0] === 'agents' && !KNOWN.includes(argv[1]) && argv.length <= 2;
const [mode, dirArg] = argv[0] === 'ui' ? ['ui', argv[2]] : argv[0] === 'agents' ? ['agents', agentsShow ? argv[1] : argv[2]] : argv;
const project = path.resolve(dirArg || process.cwd());
const claudeMd = path.join(project, 'CLAUDE.md');
const settingsPath = path.join(project, '.claude', 'settings.local.json');

function currentMode() {
  if (!fs.existsSync(claudeMd)) return null;
  const m = fs.readFileSync(claudeMd, 'utf8').match(/DEVKIT-MODE:START -->\s*<!-- mode: (\w+) -->/);
  return m ? m[1] : null;
}

if (mode === 'status') {
  console.log(`mode: ${currentMode() || 'none (this project has not picked a mode)'}`);
  process.exit(0);
}
if (mode === 'ui') {
  ui(argv[1]);
  process.exit(0);
}
if (mode === 'agents') {
  agents(agentsShow ? undefined : argv[1]);
  process.exit(0);
}
if (mode !== 'hitl' && mode !== 'auto') {
  console.error('usage: switch-mode.mjs hitl|auto|status [projectDir]  |  switch-mode.mjs ui web|taste|both|off [projectDir]');
  process.exit(1);
}

const stack = JSON.parse(fs.readFileSync(path.join(KIT, 'stack.json'), 'utf8'));
const template = fs.readFileSync(path.join(KIT, 'templates', `mode-${mode}.md`), 'utf8').trim();

// 1. blocked skills: the ones another tool in the stack already does, and in auto
//    the ones that would stop to interview the user. Rules that are not ours stay.
let settings = {};
if (fs.existsSync(settingsPath)) {
  settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')); // a broken file stops here, unchanged
}
const blocked = stack.blocked_skills || {};
const rule = (n) => `Skill(${n})`;
const ours = new Set([...(blocked.always || []), ...(blocked.hitl || []), ...(blocked.auto || [])].map(rule));
const want = [...(blocked.always || []), ...(blocked[mode] || [])].map(rule);
settings.permissions = settings.permissions || {};
settings.permissions.deny = [...(settings.permissions.deny || []).filter((r) => !ours.has(r)), ...want];
if (!settings.permissions.deny.length) delete settings.permissions.deny;
if (!Object.keys(settings.permissions).length) delete settings.permissions;
fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');

// 2. CLAUDE.md: swap the marked block, keep everything outside it
const block = `${START}\n<!-- mode: ${mode} -->\n${template}\n${END}`;
let md = fs.existsSync(claudeMd) ? fs.readFileSync(claudeMd, 'utf8') : '# Project rules\n';
const s = md.indexOf(START);
const e = md.indexOf(END);
if (s !== -1 && e > s) md = md.slice(0, s) + block + md.slice(e + END.length);
else md = md.trimEnd() + '\n\n' + block + '\n';
fs.writeFileSync(claudeMd, md);

console.log(`mode: ${mode}`);
console.log(`blocked skills: ${want.length}`);

// The web interface set for this project. Installing and removing its plugins is a
// `claude plugin` command, run by /mode ui. This only handles impeccable where a machine has
// it at user scope (devkit versions before 1.6.0 installed it there): "taste" blocks its
// skill here and turns its automatic check off through impeccable's own per-project switch;
// every other choice clears that block. "impeccable" is the earlier name for "web".
function ui(choice) {
  if (!['web', 'impeccable', 'taste', 'both', 'off'].includes(choice)) {
    console.error('usage: switch-mode.mjs ui web|taste|both|off [projectDir]');
    process.exit(1);
  }
  const RULE = 'Skill(impeccable:impeccable)';
  const off = choice === 'taste';
  const skill = { web: 'impeccable', impeccable: 'impeccable', taste: 'taste-skill', both: 'taste-skill for marketing pages, impeccable for the rest', off: 'none' }[choice];

  const settings = fs.existsSync(settingsPath) ? JSON.parse(fs.readFileSync(settingsPath, 'utf8')) : {};
  settings.permissions = settings.permissions || {};
  const deny = (settings.permissions.deny || []).filter((r) => r !== RULE);
  if (off) deny.push(RULE);
  if (deny.length) settings.permissions.deny = deny; else delete settings.permissions.deny;
  if (!Object.keys(settings.permissions).length) delete settings.permissions;
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');

  const cfgPath = path.join(project, '.impeccable', 'config.json');
  const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
  if (off) {
    cfg.hook = { ...(cfg.hook || {}), enabled: false };
  } else if (cfg.hook && cfg.hook.enabled === false) {
    delete cfg.hook.enabled; // back to impeccable's default, which is on
    if (!Object.keys(cfg.hook).length) delete cfg.hook;
  }
  if (Object.keys(cfg).length) {
    fs.mkdirSync(path.dirname(cfgPath), { recursive: true });
    fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + '\n');
  } else if (fs.existsSync(cfgPath)) {
    fs.rmSync(cfgPath);
  }
  console.log(`web interface set: ${choice === 'off' ? 'off' : 'on'}`);
  console.log(`design skill: ${skill}`);
  console.log(`impeccable's block in this project: ${off ? 'set (skill blocked, automatic check off)' : 'not set'}`);
}

// The model that agents run on in this project, for agents that have no model of their own.
// Claude Code reads CLAUDE_CODE_SUBAGENT_MODEL when a session starts; "same" removes it, so
// agents run on the chat model again. It is each person's own choice, so it lives in
// settings.local.json.
function agents(choice) {
  const KEY = 'CLAUDE_CODE_SUBAGENT_MODEL';
  const settings = fs.existsSync(settingsPath) ? JSON.parse(fs.readFileSync(settingsPath, 'utf8')) : {};
  if (choice === undefined) {
    console.log(`agent model: ${settings.env?.[KEY] || 'same as the chat model (no choice recorded)'}`);
    return;
  }
  if (!KNOWN.includes(choice)) {
    console.error(`usage: switch-mode.mjs agents [${KNOWN.join('|')}] [projectDir]`);
    process.exit(1);
  }
  settings.env = settings.env || {};
  if (choice === 'same') delete settings.env[KEY]; else settings.env[KEY] = choice;
  if (!Object.keys(settings.env).length) delete settings.env;
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
  console.log(`agent model: ${choice === 'same' ? 'same as the chat model' : choice}`);
  console.log('applies by itself from the next session; in this session pass it as `model` on each agent');
}

