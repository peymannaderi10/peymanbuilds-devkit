#!/usr/bin/env node
// Brings this machine up to the versions the playbook currently pins.
// Third-party plugins are pinned to exact commits in the playbook's marketplace,
// so this never pulls anything the maintainer has not approved.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stack = JSON.parse(fs.readFileSync(path.join(root, 'playbook', 'stack.json'), 'utf8'));
const failed = [];
function run(cmd) {
  console.log(`\n> ${cmd}`);
  try { execSync(cmd, { stdio: 'inherit' }); } catch { failed.push(cmd); }
}

run(`claude plugin marketplace update ${stack.marketplace}`);
for (const name of stack.plugins) run(`claude plugin update ${name}@${stack.marketplace}`);
for (const [tool, cmd] of Object.entries(stack.cli)) {
  try { execSync(`${tool} --version`, { stdio: 'ignore' }); } catch { console.log(`\n> ${tool}: not installed, skipped`); continue; }
  run(cmd);
}

console.log(failed.length ? `\nDid not update:\n  ${failed.join('\n  ')}` : '\nEverything is up to date.');
console.log('Run /reload-plugins, or start a new session, to load new versions.');
