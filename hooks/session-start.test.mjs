// Self-check for the stale-mode-rules note. Run: node hooks/session-start.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sstart-'));
const proj = path.join(tmp, 'proj'); fs.mkdirSync(proj);
const env = { ...process.env, CLAUDE_PROJECT_DIR: proj, CLAUDE_PLUGIN_ROOT: path.resolve(here, '..'), CLAUDE_PLUGIN_DATA: path.join(tmp, 'data'), CLAUDE_CONFIG_DIR: path.join(tmp, 'cfg') };
const note = () => /mode rules in this project's CLAUDE\.md are older/.test(spawnSync('node', [path.join(here, 'session-start.mjs')], { encoding: 'utf8', env, cwd: proj }).stdout);
const md = path.join(proj, 'CLAUDE.md');

try {
  assert.equal(note(), false, 'no CLAUDE.md: nothing said');
  assert.equal(spawnSync('node', [path.resolve(here, '..', 'skills', 'mode', 'switch-mode.mjs'), 'hitl', proj]).status, 0);
  assert.equal(note(), false, 'a block written by this version is current');
  fs.writeFileSync(md, fs.readFileSync(md, 'utf8').replace(/\n/g, '\r\n'));
  assert.equal(note(), false, 'line endings alone do not make it old');
  fs.writeFileSync(md, fs.readFileSync(md, 'utf8').replace('The owner steers.', 'The owner steers. Use /devkit:mode ui web.'));
  assert.equal(note(), true, 'a block that differs from the template is reported');
  assert.equal(spawnSync('node', [path.resolve(here, '..', 'skills', 'mode', 'switch-mode.mjs'), 'hitl', proj]).status, 0);
  assert.equal(note(), false, 'refreshing it clears the note');
  console.log('session-start: all checks passed');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
