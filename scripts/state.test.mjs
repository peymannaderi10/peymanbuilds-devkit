// Self-check for the per-project skills record. Run: node scripts/state.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'state.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'state-'));
const data = path.join(tmp, 'data');
const a = path.join(tmp, 'a'); const b = path.join(tmp, 'b');
fs.mkdirSync(a); fs.mkdirSync(b);
const run = (...args) => spawnSync('node', [script, data, ...args], { encoding: 'utf8' });
const list = () => JSON.parse(run('project-skills').stdout);

try {
  assert.equal(run('project-skills').stdout.trim(), 'none');
  assert.equal(run('skill-added', a, 'x', 'x@market', 'design for web pages').status, 0);
  assert.equal(run('skill-added', b, 'x', 'x@market', 'design for web pages').status, 0);
  assert.equal(run('skill-added', a, 'y', 'owner/repo#abc@y', 'testing').status, 0);
  assert.equal(run('skill-added', a, 'x', 'x@market', 'design for web pages').status, 0); // recorded twice, kept once
  assert.deepEqual(list().map((e) => `${path.basename(e.project)}:${e.name}`).sort(), ['a:x', 'a:y', 'b:x']);
  assert.ok(list().every((e) => e.source && e.job && /^\d{4}-\d\d-\d\d$/.test(e.since)));

  assert.equal(run('skill-removed', a, 'x').status, 0);
  assert.deepEqual(list().map((e) => `${path.basename(e.project)}:${e.name}`).sort(), ['a:y', 'b:x']);

  fs.rmSync(b, { recursive: true });
  assert.deepEqual(list().map((e) => e.name), ['y'], 'a deleted project drops out');
  assert.equal(run('skill-added', a, 'z', 'z@market').status, 1, 'a source and a job are required');
  console.log('state: all checks passed');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
