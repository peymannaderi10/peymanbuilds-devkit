#!/usr/bin/env node
// SessionStart hook. Whatever this prints is added to the session's context.
// It prints the playbook's standing instructions, and, when they apply, a
// first-run note and the weekly sweep reminder. It writes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = process.env.CLAUDE_PLUGIN_DATA || '';
const kit = path.join(root, 'playbook').replace(/\\/g, '/');

const out = [fs.readFileSync(path.join(root, 'playbook', 'INSTRUCTIONS.md'), 'utf8').replaceAll('{{KIT}}', kit).trim()];

if (data && !fs.existsSync(path.join(data, 'setup-done'))) {
  out.push('Playbook: first-time setup has not been run on this machine. Tell the user once, in one line, to run /playbook:setup.');
}

const DAYS = 7;
let last = null;
try { last = new Date(fs.readFileSync(path.join(data, 'last-sweep'), 'utf8').trim()); } catch {}
const age = last && !isNaN(last) ? (Date.now() - last.getTime()) / 86400000 : Infinity;
if (age >= DAYS) {
  const when = age === Infinity ? 'never run' : `last run ${Math.floor(age)} days ago`;
  out.push(`Playbook: the weekly stack sweep is due (${when}). Tell the user once, in one line, and offer to run /playbook:stack-scout in the background. Do not run it unasked.`);
}
console.log(out.join('\n\n'));
