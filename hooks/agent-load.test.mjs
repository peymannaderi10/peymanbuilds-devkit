// Self-check for the agent counter, the pressure check and the learned figure. Run: node hooks/agent-load.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = fs.mkdtempSync(path.join(os.tmpdir(), 'aload-'));
const base = { ...process.env, CLAUDE_CONFIG_DIR: cfg, DEVKIT_CPU_PCT: '10', DEVKIT_FREE_MB: '9000' };
const hook = (script, input, env = {}) => spawnSync('node', [path.join(here, script)], { encoding: 'utf8', input: JSON.stringify(input), env: { ...base, ...env } }).stdout;
const start = () => hook('agent-load.mjs', { hook_event_name: 'SubagentStart', session_id: 's1' });
const stop = () => hook('agent-load.mjs', { hook_event_name: 'SubagentStop', session_id: 's1' });
const ask = (env) => hook('context-guard.mjs', { hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_input: {}, session_id: 's1' }, env);
const learned = () => spawnSync('node', ['-e', "import('./agent-load.mjs').then(m => console.log(m.learned()))"], { encoding: 'utf8', cwd: here, env: base }).stdout.trim();

try {
  assert.equal(ask().trim(), '', 'room to spare: the agent starts');
  start(); start(); start(); stop();
  const low = JSON.parse(ask({ DEVKIT_FREE_MB: '300' }));
  assert.equal(low.hookSpecificOutput.permissionDecision, 'deny');
  assert.match(low.hookSpecificOutput.permissionDecisionReason, /300 MB of memory free, under the 2048 MB floor\), with 2 agents running/);
  assert.equal(learned(), '0', 'one refusal is not yet a figure');
  start(); start(); // four running
  assert.match(JSON.parse(ask({ DEVKIT_CPU_PCT: '97' })).hookSpecificOutput.permissionDecisionReason, /the processor 97% busy, over the 90% ceiling\), with 4 agents running/);
  assert.equal(learned(), '2', 'ran short at 2 and at 4: one under the average of 3');
  assert.equal(ask({ DEVKIT_FREE_MB: '300', DEVKIT_MIN_FREE_MB: '200' }).trim(), '', 'the floor can be lowered');
  stop(); stop(); stop(); stop(); stop(); // one stop too many must not go below zero
  assert.match(JSON.parse(ask({ DEVKIT_FREE_MB: '300' })).hookSpecificOutput.permissionDecisionReason, /floor\)\. Start no new agent/, 'none running: refused, and nothing learned from it');
  assert.equal(learned(), '2');
  console.log('agent-load: all checks passed');
} finally {
  fs.rmSync(cfg, { recursive: true, force: true });
}
