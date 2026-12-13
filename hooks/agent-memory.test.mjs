// Self-check for the memory floor on new agents. Run: node hooks/agent-memory.test.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const guard = path.join(path.dirname(fileURLToPath(import.meta.url)), 'context-guard.mjs');
const run = (env) => spawnSync('node', [guard], { encoding: 'utf8', input: JSON.stringify({ hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_input: {} }), env: { ...process.env, ...env } }).stdout;

const low = JSON.parse(run({ DEVKIT_FREE_MB: '300' }));
assert.equal(low.hookSpecificOutput.permissionDecision, 'deny');
assert.match(low.hookSpecificOutput.permissionDecisionReason, /300 MB of memory free, under the 2048 MB floor/);
assert.equal(run({ DEVKIT_FREE_MB: '9000' }).trim(), '', 'room to spare: the call goes through');
assert.equal(run({ DEVKIT_FREE_MB: '300', DEVKIT_MIN_FREE_MB: '200' }).trim(), '', 'the owner can lower the floor');
console.log('agent-memory: all checks passed');
