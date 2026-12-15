// Self-check for board.mjs. Run: node devkit/plan/board.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { render } from './board.mjs';

const left = (html, title) => Number(new RegExp(`left:(\\d+)px;top:\\d+px"><b>${title}<`).exec(html)[1]);
const top = (html, title) => Number(new RegExp(`left:\\d+px;top:(\\d+)px"><b>${title}<`).exec(html)[1]);

const board = {
  title: 'Routes from a real day',
  end: 'one real day\'s routes to judge',
  tasks: [
    { id: 1, title: 'Count the lists', note: 'counts only', waits: [], who: 'claude' },
    { id: 2, title: 'Routes', note: 'two variants', waits: [], who: 'agent' },
    { id: 3, title: 'Day page', note: 'plain page', waits: [1, 2], who: 'agent' },
    { id: 4, title: 'You judge day 1', note: '', waits: [3], who: 'you' },
  ],
};
const html = render(board);

// tasks that wait on nothing share the first column; each later one sits one column past what it waits on
assert.equal(left(html, 'Count the lists'), left(html, 'Routes'));
assert.notEqual(top(html, 'Count the lists'), top(html, 'Routes'));
assert.ok(left(html, 'Day page') > left(html, 'Routes'));
assert.ok(left(html, 'You judge day 1') > left(html, 'Day page'));
// one line per wait, the owner's stop is marked, and the end is stated
assert.equal((html.match(/marker-end="url\(#tip\)"/g) || []).length, 3);
assert.match(html, /class="task you"[^>]*><b>You judge day 1</);
assert.ok(html.includes("At the end you have:</b> one real day's routes to judge"));
assert.doesNotMatch(html, /this plan has none that do/);

// text from the plan cannot become markup
const hostile = render({ title: '<script>x</script>', end: 'a & b', tasks: [{ id: 'a', title: '<img onerror=1>', note: '"q"', waits: [] }] });
assert.doesNotMatch(hostile, /<script>x|<img onerror/);
assert.match(hostile, /&lt;script&gt;x/);

// a bad plan still draws: an unknown wait is ignored, a loop is cut, an empty plan gives a page
const odd = render({ title: 'Odd', end: '', tasks: [{ id: 1, title: 'A', waits: [2, 99] }, { id: 2, title: 'B', waits: [1] }] });
assert.match(odd, /<b>A<\/b>/);
assert.match(odd, /<b>B<\/b>/);
assert.match(render({}), /<h1>Plan<\/h1>/);
assert.match(render({ title: 'One', tasks: [{ id: 1, title: 'Only', waits: [] }] }), /this plan has none that do/);

// the command writes board.html beside the json and prints its path
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'board-'));
fs.writeFileSync(path.join(dir, 'board.json'), JSON.stringify(board));
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'board.mjs');
const run = spawnSync('node', [script, path.join(dir, 'board.json')], { encoding: 'utf8' });
assert.equal(run.status, 0);
assert.equal(run.stdout.trim(), path.join(dir, 'board.html'));
assert.equal(fs.readFileSync(path.join(dir, 'board.html'), 'utf8'), html);
assert.equal(spawnSync('node', [script], { encoding: 'utf8' }).status, 1);
fs.rmSync(dir, { recursive: true, force: true });
console.log('board: all checks passed');
