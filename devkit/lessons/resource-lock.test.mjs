// Self-check for resource-lock.mjs. Run: node devkit/lessons/resource-lock.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), 'resource-lock.mjs');
const project = fs.mkdtempSync(path.join(os.tmpdir(), 'reslock-'));
const script = path.join(project, '.claude', 'hooks', 'resource-lock.mjs');
fs.mkdirSync(path.dirname(script), { recursive: true });
fs.copyFileSync(src, script);
const config = path.join(project, '.claude', 'resource-locks.json');
const env = { ...process.env, CLAUDE_PROJECT_DIR: '' }; // the script must find the project from its own place
delete env.CLAUDE_PROJECT_DIR;

const check = (command) => spawnSync('node', [script, 'check'], { input: JSON.stringify({ tool_input: { command } }), env, encoding: 'utf8' });
const run = (...a) => spawnSync('node', [script, 'run', ...a], { env, encoding: 'utf8', cwd: project });

// no list: nothing is guarded
assert.equal(check('python train.py').status, 0);

fs.writeFileSync(config, JSON.stringify([{ name: 'gpu', match: 'train\\.py|vllm serve', why: 'lesson 1' }]));
assert.equal(check('git status').status, 0, 'unrelated command passes');
const denied = check('python train.py --lane 2');
assert.equal(denied.status, 2, 'guarded command is refused');
assert.match(denied.stderr, /one job at a time \(lesson 1\)/);
assert.equal(check('node .claude/hooks/resource-lock.mjs run gpu -- "python train.py"').status, 0, 'wrapped command passes');
assert.equal(check('node .claude/hooks/resource-lock.mjs run other -- "python train.py"').status, 2, 'wrapped under another name is refused');

// run: passes the exit code through and releases the lock
assert.equal(run('gpu', '--', 'node -e "process.exit(7)"').status, 7);
assert.ok(!fs.existsSync(path.join(project, '.claude', 'locks', 'gpu.lock')), 'lock released after the job');
assert.equal(run('nope', '--', 'node -v').status, 1, 'unknown resource');

// a second job is refused while the first holds the lock
const first = spawn('node', [script, 'run', 'gpu', '--', 'node -e "setTimeout(()=>{},4000)"'], { env, cwd: project, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1500));
const second = run('gpu', '--', 'node -v');
assert.equal(second.status, 3, 'second job refused');
assert.match(second.stderr, /is held since/);
assert.match(spawnSync('node', [script, 'status'], { env, encoding: 'utf8' }).stdout, /gpu: held since/);
await new Promise((r) => first.on('exit', r));
assert.equal(run('gpu', '--', 'node -v').status, 0, 'free again after the first job ends');

// a lock left by a dead job is taken over
fs.writeFileSync(path.join(project, '.claude', 'locks', 'gpu.lock'), JSON.stringify({ pid: 999999, since: 'x', command: 'dead' }));
assert.equal(run('gpu', '--', 'node -v').status, 0, 'stale lock taken over');

// a broken list blocks, it does not silently guard nothing
fs.writeFileSync(config, '{ not json');
assert.equal(check('git status').status, 2);

fs.rmSync(project, { recursive: true, force: true });
console.log('resource-lock: all checks passed');
