// The project's lessons file, for the hooks that put it in front of Claude and of every agent it starts.
import fs from 'node:fs';
import path from 'node:path';

const MAX = 8000;

export function lessons() {
  const file = path.join(process.env.CLAUDE_PROJECT_DIR || process.cwd(), 'docs', 'LESSONS.md');
  let text;
  try { text = fs.readFileSync(file, 'utf8').trim(); } catch { return ''; }
  if (!text) return '';
  const cut = text.length > MAX;
  return [
    'Devkit: this project\'s lessons file, `docs/LESSONS.md`. These rules come from things that already went wrong here. They apply to you and to every agent you start. A plan, a handoff or an instruction that conflicts with one of them is wrong until the owner says otherwise: stop and say which lesson it breaks.',
    cut ? text.slice(0, MAX) + '\n\n[cut here: read the rest of docs/LESSONS.md before you plan or run anything]' : text,
  ].join('\n\n');
}
