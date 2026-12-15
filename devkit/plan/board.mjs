#!/usr/bin/env node
// Draws a plan as one page a person can take in at a glance: a box per task, left to right in
// the order they can run, tasks in one column running side by side, a line from each task to
// what it waits on, and the owner's own stops marked. The plan file stays for Claude and agents.
//
//   node board.mjs <board.json>      writes board.html beside it and prints its path
//
// board.json: { "title": "...", "end": "what the owner will have at the end",
//               "tasks": [ { "id": "1", "title": "...", "note": "...", "waits": ["..."],
//                            "who": "agent" | "claude" | "you" } ] }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const WHO = { agent: 'An agent builds this', claude: 'Claude does this', you: 'Needs you' };
// shortcut: a line to a task more than one column back runs behind the boxes between them; route it around if plans grow dense.
const W = 200, H = 104, GAP_X = 44, GAP_Y = 18, PAD = 24;

export function render(board) {
  const tasks = (board.tasks || []).map((t) => ({ ...t, id: String(t.id), waits: (t.waits || []).map(String) }));
  const byId = new Map(tasks.map((t) => [t.id, t]));
  // A task's column is one past the furthest column it waits on. A wait on an unknown id is
  // ignored, and a loop is cut where it is found, so a bad plan still draws.
  const col = new Map();
  const depth = (t, seen = new Set()) => {
    if (col.has(t.id)) return col.get(t.id);
    if (seen.has(t.id)) return 0;
    seen.add(t.id);
    const d = Math.max(-1, ...t.waits.filter((w) => byId.has(w)).map((w) => depth(byId.get(w), seen))) + 1;
    col.set(t.id, d);
    return d;
  };
  tasks.forEach((t) => depth(t));
  const rows = new Map();
  const at = new Map();
  for (const t of tasks) {
    const c = col.get(t.id);
    const r = rows.get(c) || 0;
    rows.set(c, r + 1);
    at.set(t.id, { x: PAD + c * (W + GAP_X), y: PAD + r * (H + GAP_Y) });
  }
  const width = PAD * 2 + (Math.max(0, ...col.values()) + 1) * (W + GAP_X) - GAP_X;
  const height = PAD * 2 + Math.max(1, ...rows.values()) * (H + GAP_Y) - GAP_Y;
  const lines = tasks.flatMap((t) => t.waits.filter((w) => byId.has(w) && col.get(w) < col.get(t.id)).map((w) => {
    const a = at.get(w), b = at.get(t.id);
    const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2, mid = (x1 + x2) / 2;
    return `<path d="M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2 - 6} ${y2}" marker-end="url(#tip)"/>`;
  }));
  const boxes = tasks.map((t) => {
    const p = at.get(t.id);
    const who = WHO[t.who] ? t.who : 'agent';
    return `<li class="task ${who}" style="left:${p.x}px;top:${p.y}px"><b>${esc(t.title)}</b><span>${esc(t.note)}</span><i>${WHO[who]}</i></li>`;
  });
  const beside = [...rows.values()].filter((n) => n > 1).length;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(board.title || 'Plan')}</title>
<style>
:root { color-scheme: light dark; --bg:#fff; --ink:#1a1a1a; --soft:#5b5b5b; --line:#9a9a9a; --box:#f4f4f2; --you:#fff3cd; --you-line:#b8860b; }
@media (prefers-color-scheme: dark) { :root { --bg:#141414; --ink:#ededed; --soft:#a8a8a8; --line:#777; --box:#222; --you:#3a3000; --you-line:#e0b000; } }
body { margin:0; padding:24px; background:var(--bg); color:var(--ink); font:15px/1.4 system-ui, 'Segoe UI', sans-serif; }
h1 { font-size:22px; margin:0 0 4px; } p { margin:0 0 6px; color:var(--soft); max-width:70ch; } p b { color:var(--ink); }
.scroll { overflow:auto; margin-top:16px; } .board { position:relative; width:${width}px; height:${height}px; }
svg { position:absolute; inset:0; } path { fill:none; stroke:var(--line); stroke-width:1.5; } marker path { fill:var(--line); stroke:none; }
ul { list-style:none; margin:0; padding:0; }
.task { position:absolute; box-sizing:border-box; width:${W}px; height:${H}px; padding:10px 12px; border-radius:10px; background:var(--box); border:1px solid var(--line); display:flex; flex-direction:column; overflow:hidden; }
.task b { font-size:15px; } .task span { color:var(--soft); font-size:13px; flex:1; } .task i { font-style:normal; font-size:12px; color:var(--soft); }
.task.you { background:var(--you); border:2px solid var(--you-line); } .task.you i { color:var(--ink); font-weight:600; }
</style></head><body>
<h1>${esc(board.title || 'Plan')}</h1>
<p><b>At the end you have:</b> ${esc(board.end)}</p>
<p>Read left to right. Boxes in one column run side by side${beside ? '' : ' (this plan has none that do)'}. A line means "waits for". The highlighted boxes are where you are needed.</p>
<div class="scroll"><div class="board">
<svg width="${width}" height="${height}" aria-hidden="true"><defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>${lines.join('')}</svg>
<ul>${boxes.join('')}</ul>
</div></div>
</body></html>
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const src = process.argv[2];
  if (!src) { console.error('usage: node board.mjs <board.json>'); process.exit(1); }
  const out = path.join(path.dirname(path.resolve(src)), 'board.html');
  fs.writeFileSync(out, render(JSON.parse(fs.readFileSync(src, 'utf8'))));
  console.log(out);
}
