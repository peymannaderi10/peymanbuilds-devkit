#!/usr/bin/env node
// PreCompact hook. The devkit carries long work over by handoff, never by automatic compaction:
// a summary made at a moment nobody chose can drop a ruling that mattered. An automatic compaction
// is refused (exit 2); one the owner types (/compact) is theirs to make and passes.
// shortcut: if a session is already at the hard limit, refusing makes that request fail; the context
// guard hands off at 85% so a session should not get there.
import fs from 'node:fs';

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8')); } catch {}
if (input.trigger === 'auto') {
  process.stderr.write('Devkit: automatic compaction is refused. Start no new agents, let the running ones report, ' +
    'then run /devkit:carryover: it rewrites docs/HANDOFF.md and gives the owner the prompt to paste after /clear.\n');
  process.exitCode = 2;
}
