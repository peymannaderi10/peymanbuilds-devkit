// Self-check for guard-suppress.mjs. Run: node hooks/guard-suppress.test.mjs
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guard-suppress.mjs');
const run = (tool_input) => spawnSync('node', [script], { input: JSON.stringify({ tool_input }), encoding: 'utf8' }).stdout.trim();
const asks = (out) => out && JSON.parse(out).hookSpecificOutput.permissionDecision === 'ask';

const imp = '"C:/Users/x/.claude/plugins/cache/peymanbuilds/impeccable/4.13.1/skills/impeccable/scripts/impeccable"';
assert.ok(asks(run({ command: `${imp} hooks ignore-value nested-cards "*" --file docs/mockups/capture/index.html --reason "fixture"` })));
assert.ok(asks(run({ command: `${imp} hooks ignore-rule nested-cards` })));
assert.ok(asks(run({ command: `${imp} hooks ignore-file "docs/**"` })));
assert.ok(asks(run({ command: 'npx impeccable hooks off' })));
assert.ok(asks(run({ file_path: 'C:\\repo\\.impeccable\\config.json', content: '{}' })));
assert.ok(asks(run({ file_path: '/repo/.impeccable/config.local.json' })));
// everything else passes with no output
assert.equal(run({ command: `${imp} hooks status` }), '');
assert.equal(run({ command: `${imp} detect docs/mockups` }), '');
assert.equal(run({ command: 'git status' }), '');
assert.equal(run({ file_path: '/repo/src/config.json' }), '');
assert.equal(spawnSync('node', [script], { input: 'not json', encoding: 'utf8' }).stdout.trim(), '');
console.log('guard-suppress: all checks passed');
