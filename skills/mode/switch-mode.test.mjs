// Self-check for the mode switch and the agent model. Run: node skills/mode/switch-mode.test.mjs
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
fs.mkdirSync(path.join(dir, '.claude'));
fs.writeFileSync(path.join(dir, '.claude', 'settings.local.json'), JSON.stringify({ permissions: { deny: ['Bash(rm:*)', 'Skill(some:other)'] }, enabledPlugins: { 'x@y': true } }));

// a mode switch keeps rules and plugin choices that are not its own
assert.equal(run('hitl').status, 0);
assert.ok(read('.claude/settings.local.json').permissions.deny.includes('Bash(rm:*)'));
assert.ok(read('.claude/settings.local.json').permissions.deny.includes('Skill(some:other)'));
assert.ok(read('.claude/settings.local.json').permissions.deny.includes('Skill(mattpocock-skills:tdd)'));
assert.equal(read('.claude/settings.local.json').enabledPlugins['x@y'], true);
assert.equal(run('status').stdout.trim(), 'mode: hitl');
assert.equal(run('ui', 'web').status, 1, 'the ui command is gone');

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

// the soft limit on agents at once: shown, set, kept beside other settings, refused out of range
assert.match(run('agents', 'limit').stdout, /agent limit: 3 \(no choice recorded\)/);
assert.equal(spawnSync('node', [script, 'agents', 'limit', '5', dir], { encoding: 'utf8' }).status, 0);
assert.equal(read('.claude/settings.local.json').env.DEVKIT_AGENT_LIMIT, '5');
assert.match(run('agents', 'limit').stdout, /agent limit: 5/);
assert.ok(read('.claude/settings.local.json').permissions.deny.length > 0, 'other settings kept');
assert.equal(spawnSync('node', [script, 'agents', 'limit', '0', dir], { encoding: 'utf8' }).status, 1);

fs.rmSync(dir, { recursive: true, force: true });
console.log('switch-mode: all checks passed');
