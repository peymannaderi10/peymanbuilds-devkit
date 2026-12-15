#!/usr/bin/env node
// PostToolUse hook. An unattended run writes what is ready for the owner's look into
// docs/LOOK.md and carries on. This puts that file in front of the owner at that moment:
// a message in the transcript, and a bell plus a desktop notification for an owner who is away.
// The rule that makes Claude write the file is in templates/mode-auto.md ("Show early").
// It also speaks up once when a plan file is written: the owner does not read plan files, so Claude
// is reminded, at that moment, to show them the plan card before anything is built.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch {}
const slash = (p) => String(p || '').replace(/\\/g, '/');
const written = slash(input.tool_input?.file_path);
const command = input.tool_input?.command || '';

// A new plan file: remind Claude once per file. The card itself is Claude's to write, in chat.
if (/(^|\/)docs\/superpowers\/plans\/[^/]+\.md$/.test(written)) {
  const board = slash(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'devkit', 'plan', 'board.mjs'));
  const mark = path.join(os.tmpdir(), `devkit-plan-${crypto.createHash('sha1').update(written.toLowerCase()).digest('hex').slice(0, 16)}`);
  if (!fs.existsSync(mark)) {
    try { fs.writeFileSync(mark, ''); } catch {}
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext:
      'Devkit: a plan file was just written. The owner does not read plan files. Before any task starts, your next message shows them the plan card (the standing instructions say what it holds): what they will have at the end, the steps as a small table with what runs side by side, where they are needed, and what it will not do. For four steps or more, also draw the board: write a board.json in a folder git ignores (its shape is at the top of ' + board + '), run node "' + board + '" on it, and give the path of the page it prints as the card\'s last line. If the mode\'s rules call this plan safe, say under the card that work has started and go on without waiting; otherwise ask for their yes. Then start a builder agent for every task that waits on nothing before you build anything yourself.' } }));
  }
  process.exit(0);
}

// Which files to check: the one a file tool just wrote, or, after a shell command that names
// LOOK.md, the ones this project can hold (its own, and one per worktree).
let files = [];
if (/(^|\/)docs\/LOOK\.md$/.test(written)) files = [written];
else if (command.includes('LOOK.md')) {
  const cwd = slash(input.cwd || process.cwd());
  files = [`${cwd}/docs/LOOK.md`];
  try { for (const w of fs.readdirSync(`${cwd}/.worktrees`)) files.push(`${cwd}/.worktrees/${w}/docs/LOOK.md`); } catch {}
}

// Show a file once per change: its last shown modification time is kept in the temp folder.
const seenFile = (f) => path.join(os.tmpdir(), `devkit-look-${crypto.createHash('sha1').update(f.toLowerCase()).digest('hex').slice(0, 16)}`);
const fresh = files.filter((f) => {
  try {
    const m = String(fs.statSync(f).mtimeMs);
    let last = '';
    try { last = fs.readFileSync(seenFile(f), 'utf8'); } catch {}
    if (m === last) return false;
    fs.writeFileSync(seenFile(f), m);
    return fs.readFileSync(f, 'utf8').trim() !== '';
  } catch { return false; }
});

if (fresh.length) {
  const text = fresh.map((f) => fs.readFileSync(f, 'utf8').trim()).join('\n\n');
  const shown = text.length > 1200 ? `${text.slice(0, 1200)}\n… (the rest is in ${fresh[0]})` : text;
  console.log(JSON.stringify({
    systemMessage: `Devkit: something is ready for your look. Work goes on meanwhile; say so if it is wrong.\n\n${shown}`,
    // OSC 9 is the notification Windows Terminal, iTerm2, ConEmu and WezTerm show; the bare BEL rings elsewhere.
    terminalSequence: '\u001b]9;Claude has something ready for your look\u0007\u0007',
  }));
}
