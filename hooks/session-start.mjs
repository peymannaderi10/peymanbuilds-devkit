#!/usr/bin/env node
// SessionStart hook. Whatever this prints is added to the session's context.
// It prints the devkit's standing instructions, and, when they apply, a
// first-run note, the weekly sweep reminder and the project's lessons file. It writes nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lessons } from './lessons.mjs';
import { memoryDue } from './memory.mjs';
import { learned } from './agent-load.mjs';

const root = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = process.env.CLAUDE_PLUGIN_DATA || '';
const kit = path.join(root, 'devkit').replace(/\\/g, '/');

const out = [fs.readFileSync(path.join(root, 'devkit', 'INSTRUCTIONS.md'), 'utf8').replaceAll('{{KIT}}', kit).trim()];

if (data && !fs.existsSync(path.join(data, 'setup-done'))) {
  out.push('Devkit: first-time setup has not been run on this machine. Tell the user once, in one line, to run /devkit:setup.');
}

const DAYS = 7;
let last = null;
try { last = new Date(fs.readFileSync(path.join(data, 'last-sweep'), 'utf8').trim()); } catch {}
const age = last && !isNaN(last) ? (Date.now() - last.getTime()) / 86400000 : Infinity;
if (age >= DAYS) {
  const when = age === Infinity ? 'never run' : `last run ${Math.floor(age)} days ago`;
  out.push(`Devkit: the weekly stack sweep is due (${when}). Tell the user once, in one line, and offer to run /devkit:stack-scout in the background. Do not run it unasked.`);
}
try {
  const due = data ? memoryDue(process.env.CLAUDE_PROJECT_DIR || process.cwd(), data) : '';
  if (due) out.push(`Devkit: this project's Claude memory is due for a tidy: ${due}. Tell the user once, in one line, and offer /devkit:memory-tidy. Do not run it unasked.`);
} catch { /* a memory check must never break session start */ }

// The devkit hands work over; it does not rely on compaction. Say so once while the setting is still on.
try {
  const cfg = process.env.CLAUDE_CONFIG_DIR || path.join(process.env.USERPROFILE || process.env.HOME || '', '.claude');
  const s = JSON.parse(fs.readFileSync(path.join(cfg, 'settings.json'), 'utf8'));
  if (s.autoCompactEnabled !== false) {
    out.push('Devkit: automatic compaction is switched on in this user\'s Claude Code settings. Tell the user once, in one line: the devkit carries long work over with /devkit:carryover and refuses automatic compaction, so it is cleaner to switch Auto-compact off in /config, which also switches idle compaction off. Do not change the setting yourself.');
  }
} catch { /* unreadable settings: say nothing */ }

// A project's mode rules are a copy of the template, taken when the mode was last set. When the
// template has changed since, say so: otherwise the copy stays old for good and can name
// commands and tools that no longer exist.
try {
  const md = fs.readFileSync(path.join(process.env.CLAUDE_PROJECT_DIR || process.cwd(), 'CLAUDE.md'), 'utf8').replace(/\r\n/g, '\n');
  const m = md.match(/<!-- DEVKIT-MODE:START -->\n<!-- mode: (\w+) -->\n([\s\S]*?)\n<!-- DEVKIT-MODE:END -->/);
  if (m) {
    const now = fs.readFileSync(path.join(root, 'devkit', 'templates', `mode-${m[1]}.md`), 'utf8').replace(/\r\n/g, '\n').trim();
    if (m[2].trim() !== now) out.push(`Devkit: the mode rules in this project's CLAUDE.md are older than the installed devkit, so they may name commands or tools that no longer exist. Tell the user once, in one line, and offer to refresh them: /devkit:mode ${m[1]} rewrites only the block between the DEVKIT-MODE markers and writes no handoff. Until they are refreshed, where those rules and these standing instructions disagree, these are the current ones.`);
  }
} catch { /* no CLAUDE.md, no mode block or an unknown mode: say nothing */ }

// A roadmap written before "core first" names no core. Say so once per session until it does,
// or work that only matters once the core is good goes on being built ahead of it.
try {
  const road = fs.readFileSync(path.join(process.env.CLAUDE_PROJECT_DIR || process.cwd(), 'docs', 'ROADMAP.md'), 'utf8');
  if (!/^\*\*Core:\*\*/m.test(road)) out.push('Devkit: this project\'s roadmap has no **Core** line, so nothing says what the project\'s worth rests on or whether that has been proven. Before you plan or build the next thing, tell the user in a few lines: what you take the core to be, whether anything has proven it yet, and the cheapest real run that would let them judge it now, with its inputs got by hand. Ask whether to do that first, and write their answer into a **Core** line under the roadmap\'s goal.');
} catch { /* no roadmap: the kickoff writes one */ }

// How many agents this machine keeps up with, learned from the times it ran short.
try {
  const n = learned();
  if (n) out.push(`Devkit: this machine has run short of memory or processor with more than ${n} agent${n === 1 ? '' : 's'} running at once. Keep to ${n} at a time for agents that build, run tests or open a browser; agents that only read and search may go over it.`);
} catch { /* no figure yet */ }

const lessonsText = lessons();
if (lessonsText) out.push(lessonsText);
console.log(out.join('\n\n'));
