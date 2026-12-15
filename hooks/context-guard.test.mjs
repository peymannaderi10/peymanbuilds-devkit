// Self-check for the context guard. Run: node --test hooks/context-guard.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOKS = path.dirname(fileURLToPath(import.meta.url));
const WINDOW = 10000;
const MIN = 60 * 1000;
const iso = (msAgo) => new Date(Date.now() - msAgo).toISOString();
const made = [];
after(() => made.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

function makeProject() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ctxguard-'));
  made.push(dir);
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.mkdirSync(path.join(dir, 'cfg'));
  return dir;
}
// A transcript whose last main-conversation reply used `tokens` of input.
function writeTranscript(dir, tokens, { extra = [], promptAgo = 10 * MIN, model = 'claude-test' } = {}) {
  const a = Math.floor(tokens / 4), b = Math.floor(tokens / 4), c = tokens - a - b;
  const lines = [
    { type: 'user', timestamp: iso(promptAgo), message: { role: 'user', content: 'a real prompt' } },
    { type: 'assistant', timestamp: iso(5 * MIN), message: { model, role: 'assistant',
      usage: { input_tokens: a, cache_creation_input_tokens: b, cache_read_input_tokens: c, output_tokens: 50 } } },
    { type: 'user', timestamp: iso(4 * MIN), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'x', content: 'ok' }] } },
    ...extra,
  ];
  const p = path.join(dir, 'transcript.jsonl');
  fs.writeFileSync(p, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  return p;
}
function run(dir, event, extra = {}, env = {}) {
  const input = { hook_event_name: event, session_id: 's1', transcript_path: path.join(dir, 'transcript.jsonl'), cwd: dir, ...extra };
  const r = spawnSync('node', [path.join(HOOKS, 'context-guard.mjs')], { input: JSON.stringify(input), encoding: 'utf8',
    env: { ...process.env, CLAUDE_CONFIG_DIR: path.join(dir, 'cfg'), CLAUDE_PROJECT_DIR: dir, DEVKIT_CONTEXT_WINDOW: String(WINDOW), ...env } });
  return r.stdout.trim() ? JSON.parse(r.stdout) : null;
}
const denied = (o) => o?.hookSpecificOutput?.permissionDecision === 'deny';

test('agents are allowed at the limit and refused past it', () => {
  const dir = makeProject();
  writeTranscript(dir, 8500);
  assert.equal(run(dir, 'PreToolUse', { tool_name: 'Agent' }), null, '85% exactly: allowed');
  writeTranscript(dir, 8600);
  const out = run(dir, 'PreToolUse', { tool_name: 'Agent' });
  assert.ok(denied(out));
  assert.match(out.hookSpecificOutput.permissionDecisionReason, /86% full.*\/devkit:carryover/s);
});

test('an agent\'s own turns do not count as the main conversation', () => {
  const dir = makeProject();
  writeTranscript(dir, 3000, { extra: [{ type: 'assistant', isSidechain: true, timestamp: iso(MIN), message: { model: 'claude-test',
    usage: { input_tokens: 9900, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } } }] });
  assert.equal(run(dir, 'PreToolUse', { tool_name: 'Agent' }), null);
});

test('the level is told from the tell mark, and the handoff is asked for past the limit', () => {
  const dir = makeProject();
  writeTranscript(dir, 4000);
  assert.equal(run(dir, 'UserPromptSubmit'), null, 'quiet below the mark');
  writeTranscript(dir, 6200);
  assert.equal(run(dir, 'UserPromptSubmit'), null, 'still quiet at 62%: nothing is raised before 75%');
  writeTranscript(dir, 7800);
  assert.match(run(dir, 'UserPromptSubmit').hookSpecificOutput.additionalContext, /78% full.*refused past 85%.*Ask the owner once.*their call/s);
  writeTranscript(dir, 9000);
  assert.match(run(dir, 'UserPromptSubmit').hookSpecificOutput.additionalContext, /90% full.*Start no new agents.*\/devkit:carryover/s);
});

test('stopping past the limit: sent back once for the handoff, released when it is fresh', () => {
  const dir = makeProject();
  writeTranscript(dir, 9000);
  const first = run(dir, 'Stop');
  assert.equal(first.decision, 'block');
  assert.match(first.reason, /docs\/HANDOFF\.md has not been rewritten/);
  assert.equal(run(dir, 'Stop', { stop_hook_active: true }).decision, undefined, 'never blocks twice in a row');
  fs.writeFileSync(path.join(dir, 'docs', 'HANDOFF.md'), '# Handoff\n');
  const after = run(dir, 'Stop');
  assert.equal(after.decision, undefined);
  assert.match(after.systemMessage, /handoff is written.*\/clear/s);
  writeTranscript(dir, 5000);
  assert.equal(run(dir, 'Stop'), null, 'silent below the limit');
});

test('a handoff older than the owner\'s last message and older than half an hour is stale', () => {
  const dir = makeProject();
  writeTranscript(dir, 9000, { promptAgo: 10 * MIN });
  const f = path.join(dir, 'docs', 'HANDOFF.md');
  fs.writeFileSync(f, '# Handoff\n');
  const old = new Date(Date.now() - 90 * MIN);
  fs.utimesSync(f, old, old);
  assert.equal(run(dir, 'Stop').decision, 'block');
});

test('window size: the status line\'s reading, then the owner\'s auto-compact setting, then the small default', () => {
  const dir = makeProject();
  writeTranscript(dir, 180000, { model: 'claude-big' });
  const noWindow = { DEVKIT_CONTEXT_WINDOW: '' };
  assert.ok(denied(run(dir, 'PreToolUse', { tool_name: 'Agent' }, noWindow)), '180k of the 200k default is 90%');
  fs.writeFileSync(path.join(dir, 'cfg', 'settings.json'), JSON.stringify({ modelSettings: { 'claude-big': { autoCompactWindow: 1000000 } } }));
  assert.equal(run(dir, 'PreToolUse', { tool_name: 'Agent' }, noWindow), null, '180k of 1M is 18%');
  fs.writeFileSync(path.join(dir, 'cfg', 'settings.json'), JSON.stringify({ autoCompactWindow: 400000, modelSettings: { other: { autoCompactWindow: 1000000 } } }));
  assert.equal(run(dir, 'PreToolUse', { tool_name: 'Agent' }, noWindow), null, '180k of the general 400k setting is 45%');
  fs.writeFileSync(path.join(dir, 'cfg', 'settings.json'), JSON.stringify({ autoCompactWindow: 'auto' }));
  assert.ok(denied(run(dir, 'PreToolUse', { tool_name: 'Agent' }, noWindow)), '"auto" is unknown, so the small default applies');
  fs.mkdirSync(path.join(dir, 'cfg', 'devkit-context'));
  fs.writeFileSync(path.join(dir, 'cfg', 'devkit-context', 's1.json'), JSON.stringify({ total_input_tokens: 190000, window: 200000, at: new Date().toISOString() }));
  assert.ok(denied(run(dir, 'PreToolUse', { tool_name: 'Agent' }, noWindow)), 'the status line says 200k, and is newer and larger');
});

test('no usage record yet: the transcript\'s size gives an upper bound', () => {
  const dir = makeProject();
  fs.writeFileSync(path.join(dir, 'transcript.jsonl'), JSON.stringify({ type: 'user', message: { content: 'x'.repeat(120000) } }) + '\n');
  assert.ok(denied(run(dir, 'PreToolUse', { tool_name: 'Agent' })), '120 KB over 12 bytes a token is past a 10k window');
});

test('fails open on a missing transcript or unreadable input', () => {
  const dir = makeProject();
  assert.equal(run(dir, 'PreToolUse', { tool_name: 'Agent' }), null);
  const r = spawnSync('node', [path.join(HOOKS, 'context-guard.mjs')], { input: 'not json', encoding: 'utf8' });
  assert.equal(r.status, 0); assert.equal(r.stdout.trim(), '');
});
