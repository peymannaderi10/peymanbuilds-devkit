#!/usr/bin/env node
// PreToolUse hook. Silencing a check is the owner's decision, so a command or an edit that
// would suppress design-check findings is put to the owner as a permission prompt instead of
// running on Claude's own judgment. Everything else passes untouched.
//   shortcut: this knows the one tool in the stack that tells Claude to suppress findings by
//   itself (impeccable). The rule in INSTRUCTIONS.md covers every other check in words.
import fs from 'node:fs';

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch {}
const command = input.tool_input?.command || '';
const file = (input.tool_input?.file_path || '').replace(/\\/g, '/');

const suppressCommand = /impeccable(?:\.cmd)?["']?\s+hooks\s+(?:ignore-(?:value|file|rule)|off)\b/i.test(command);
const suppressEdit = /(^|\/)\.impeccable\/config(\.local)?\.json$/.test(file);

if (suppressCommand || suppressEdit) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason:
        'Devkit: this would silence a design check. A finding is fixed or left standing; hiding it is the owner\'s decision. ' +
        'Approve only if you have seen the specific finding and agree it should be ignored.',
    },
  }));
}
