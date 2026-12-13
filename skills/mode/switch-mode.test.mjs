// Self-check for the design-skill switch. Run: node skills/mode/switch-mode.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'switch-mode.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uiswitch-'));
const run = (...a) => spawnSync('node', [script, ...a, dir], { encoding: 'utf8' });
const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const RULE = 'Skill(impeccable:impeccable)';

fs.mkdirSync(path.join(dir, '.claude'));
fs.writeFileSync(path.join(dir, '.claude', 'settings.local.json'), JSON.stringify({ permissions: { deny: ['Bash(rm:*)'] }, enabledPlugins: { 'taste-skill@peymanbuilds': true } }));
fs.mkdirSync(path.join(dir, '.impeccable'));
fs.writeFileSync(path.join(dir, '.impeccable', 'config.json'), JSON.stringify({ detector: { ignoreRules: ['x'] } }));

assert.equal(run('ui', 'taste').status, 0);
assert.deepEqual(read('.claude/settings.local.json').permissions.deny, ['Bash(rm:*)', RULE]);
assert.equal(read('.impeccable/config.json').hook.enabled, false);
assert.deepEqual(read('.impeccable/config.json').detector, { ignoreRules: ['x'] }, 'other impeccable settings kept');

assert.equal(run('hitl').status, 0); // a mode switch must leave the design choice alone
assert.ok(read('.claude/settings.local.json').permissions.deny.includes(RULE));
assert.ok(read('.claude/settings.local.json').permissions.deny.includes('Bash(rm:*)'));

assert.equal(run('ui', 'both').status, 0);
assert.ok(!read('.claude/settings.local.json').permissions.deny.includes(RULE));
assert.equal(read('.impeccable/config.json').hook, undefined);
assert.equal(read('.claude/settings.local.json').enabledPlugins['taste-skill@peymanbuilds'], true, 'plugin choice untouched');

fs.rmSync(path.join(dir, '.impeccable'), { recursive: true });
assert.equal(run('ui', 'taste').status, 0);
assert.equal(run('ui', 'impeccable').status, 0);
assert.ok(!fs.existsSync(path.join(dir, '.impeccable', 'config.json')), 'a config we created is removed again');
// the set's own choices: only "taste" blocks impeccable; "web" and "off" clear the block
assert.equal(run('ui', 'taste').status, 0);
assert.match(run('ui', 'web').stdout, /web interface set: on\ndesign skill: impeccable\n/);
assert.ok(!(read('.claude/settings.local.json').permissions?.deny || []).includes(RULE));
assert.equal(run('ui', 'taste').status, 0);
assert.match(run('ui', 'off').stdout, /web interface set: off\ndesign skill: none\n/);
assert.ok(!(read('.claude/settings.local.json').permissions?.deny || []).includes(RULE));
assert.ok(!fs.existsSync(path.join(dir, '.impeccable', 'config.json')));
assert.equal(run('ui', 'nonsense').status, 1);
assert.equal(run('status').stdout.trim(), 'mode: hitl');

// the agent model: recorded per project, kept across mode switches, removed by "same"
assert.match(run('agents').stdout, /same as the chat model/);
assert.equal(run('agents', 'sonnet').status, 0);
assert.equal(read('.claude/settings.local.json').env.CLAUDE_CODE_SUBAGENT_MODEL, 'sonnet');
assert.equal(run('auto').status, 0);
assert.equal(read('.claude/settings.local.json').env.CLAUDE_CODE_SUBAGENT_MODEL, 'sonnet');
assert.match(run('agents').stdout, /agent model: sonnet/);
assert.equal(run('agents', 'same').status, 0);
assert.equal(read('.claude/settings.local.json').env, undefined);
assert.equal(spawnSync('node', [script, 'agents', 'gpt', dir], { encoding: 'utf8' }).status, 1);

fs.rmSync(dir, { recursive: true, force: true });
console.log('switch-mode: all checks passed');
