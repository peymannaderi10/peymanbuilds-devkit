// Self-check for look.mjs. Run: node hooks/look.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'look.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'look-'));
const hook = (payload) => spawnSync('node', [script], { input: JSON.stringify(payload), encoding: 'utf8' }).stdout.trim();
const run = (tool_input) => hook({ tool_name: 'Write', cwd: dir, tool_input });
const shell = (command) => hook({ tool_name: 'Bash', cwd: dir, tool_input: { command } });

fs.mkdirSync(path.join(dir, '.worktrees', 'm1', 'docs'), { recursive: true });
fs.mkdirSync(path.join(dir, 'docs'));
const look = path.join(dir, '.worktrees', 'm1', 'docs', 'LOOK.md');
// each write gets a later modification time, as a real edit would
let clock = Date.now() / 1000;
const write = (f, text) => { fs.writeFileSync(f, text); clock += 5; fs.utimesSync(f, clock, clock); };

// the file's text reaches the owner, with a bell and a desktop notification
write(look, '# For your look\n\n- **Table style.** Run `node src/cli.js table km mi`. Picked: boxed.\n');
const out = JSON.parse(run({ file_path: look }));
assert.match(out.systemMessage, /ready for your look/);
assert.match(out.systemMessage, /node src\/cli\.js table km mi/);
assert.ok(out.terminalSequence.startsWith('\u001b]9;') && out.terminalSequence.endsWith('\u0007'));
// only allowlisted sequences: one OSC 9 and bare BELs, or Claude Code drops the field
assert.equal(out.terminalSequence.replace(/\u001b\]9;[^\u0007\u001b]*\u0007/, '').replace(/\u0007/g, ''), '');

// shown once per change: the same file, unchanged, stays quiet whatever touches it next
assert.equal(run({ file_path: look }), '');
assert.equal(shell('git add docs/LOOK.md && cat .worktrees/m1/docs/LOOK.md'), '');

// a change made by a shell command is shown too, in a worktree or in the project itself
write(look, '- **Table style.** Now 12 digits.\n');
assert.match(JSON.parse(shell("sed -i 's/7/12/' .worktrees/m1/docs/LOOK.md")).systemMessage, /Now 12 digits/);
write(path.join(dir, 'docs', 'LOOK.md'), '- **Sound.** Play `out/chime.wav`.\n');
assert.match(JSON.parse(shell('echo "- **Sound.**" >> docs/LOOK.md')).systemMessage, /chime\.wav/);

// a Windows path with backslashes is the same file
write(look, '- **Table style.** Third version.\n');
assert.match(JSON.parse(run({ file_path: look.replace(/\//g, '\\') })).systemMessage, /Third version/);

// a long file is cut, and says where the rest is
write(look, 'x'.repeat(5000));
const long = JSON.parse(run({ file_path: look })).systemMessage;
assert.ok(long.length < 1700 && long.includes('the rest is in'));

// a new plan file: Claude is reminded once to show the owner the card; later edits of it stay quiet
const plan = path.join(dir, 'docs', 'superpowers', 'plans', '2026-12-15-milestone-1.md');
const first = JSON.parse(run({ file_path: plan }));
assert.equal(first.hookSpecificOutput.hookEventName, 'PostToolUse');
assert.match(first.hookSpecificOutput.additionalContext, /plan card/);
assert.match(first.hookSpecificOutput.additionalContext, /devkit\/plan\/board\.mjs/);
assert.equal(first.systemMessage, undefined);
assert.equal(run({ file_path: plan }), '');
assert.equal(run({ file_path: path.join(dir, 'docs', 'superpowers', 'specs', 'x-design.md') }), '');

// everything else passes with no output
write(look, 'changed again, but nothing names it');
assert.equal(shell('git status'), '');
assert.equal(run({ file_path: path.join(dir, 'docs', 'HANDOFF.md') }), '');
assert.equal(run({ file_path: path.join(dir, 'notdocs', 'LOOK.md') }), '');
assert.equal(run({ file_path: path.join(dir, 'other', 'docs', 'LOOK.md') }), '', 'a file that does not exist');
write(look, '  \n');
assert.equal(run({ file_path: look }), '', 'an empty file');
assert.equal(spawnSync('node', [script], { input: 'not json', encoding: 'utf8' }).stdout.trim(), '');

fs.rmSync(dir, { recursive: true, force: true });
console.log('look: all checks passed');
