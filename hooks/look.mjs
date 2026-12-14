#!/usr/bin/env node
// PostToolUse hook. An unattended run writes what is ready for the owner's look into
// docs/LOOK.md and carries on. This puts that file in front of the owner at that moment:
// a message in the transcript, and a bell plus a desktop notification for an owner who is away.
// The rule that makes Claude write the file is in templates/mode-auto.md ("Show early").
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch {}
const slash = (p) => String(p || '').replace(/\\/g, '/');
const written = slash(input.tool_input?.file_path);
const command = input.tool_input?.command || '';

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
