// Self-check for the memory reminder. Run: node hooks/memory.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = fs.mkdtempSync(path.join(os.tmpdir(), 'memchk-'));
process.env.CLAUDE_CONFIG_DIR = cfg;
const { memoryDue, memoryDir, projectKey } = await import('./memory.mjs');

const project = path.join(cfg, 'proj');
const data = path.join(cfg, 'data');
const mem = memoryDir(project);
assert.equal(projectKey('C:\\Users\\A B\\repo.x'), 'C--Users-A-B-repo-x');
assert.equal(memoryDue(project, data), '', 'no memory folder: nothing due');

fs.mkdirSync(mem, { recursive: true });
const add = (n) => fs.writeFileSync(path.join(mem, n), '---\nname: x\n---\nfact\n');
const index = (names) => fs.writeFileSync(path.join(mem, 'MEMORY.md'), names.map((n) => `- [${n}](${n}) — hook`).join('\n') + '\n');
['a.md', 'b.md', 'c.md'].forEach(add); index(['a.md', 'b.md', 'c.md']);
assert.equal(memoryDue(project, data), '', 'a few tidy memories: nothing due');

add('d.md');
assert.match(memoryDue(project, data), /1 not listed, 0 listed but missing/);
index(['a.md', 'b.md', 'c.md', 'd.md', 'gone.md']);
assert.match(memoryDue(project, data), /0 not listed, 1 listed but missing/);

['e.md'].forEach(add); index(['a.md', 'b.md', 'c.md', 'd.md', 'e.md']);
assert.match(memoryDue(project, data), /5 memories have never been reviewed/);

const state = path.join(here, '..', 'scripts', 'state.mjs');
assert.equal(spawnSync('node', [state, data, 'memory-tidied', project], { encoding: 'utf8' }).status, 0);
assert.equal(memoryDue(project, data), '', 'just reviewed: quiet');
const stamp = path.join(data, 'memory-tidy', projectKey(project));
fs.writeFileSync(stamp, new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10) + '\n');
assert.match(memoryDue(project, data), /last reviewed 4[45] days ago/);

fs.writeFileSync(stamp, new Date().toISOString().slice(0, 10) + '\n');
fs.writeFileSync(path.join(mem, 'MEMORY.md'), ['a.md', 'b.md', 'c.md', 'd.md', 'e.md'].map((n) => `- [${n}](${n})`).join('\n') + '\n' + '- note\n'.repeat(160));
assert.match(memoryDue(project, data), /close to the limit/);

fs.rmSync(cfg, { recursive: true, force: true });
console.log('memory reminder: all checks passed');
