#!/usr/bin/env node
// Status line for Claude Code: model, git branch, and how full the context is.
// /devkit:setup copies this file to ~/.claude/devkit-statusline.mjs when the owner asks for it,
// because the plugin's own folder changes name with every version. It stands alone: no imports from the devkit.
// It also leaves the exact reading where the devkit's context guard looks for it. The percentage is Claude Code's
// own `used_percentage`: input tokens against the auto-compact window, the point where it would compact by itself.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const AGENT_PCT = Number(process.env.DEVKIT_AGENT_PCT) > 0 ? Number(process.env.DEVKIT_AGENT_PCT) : 85;

async function main() {
  let s = '';
  for await (const chunk of process.stdin) s += chunk;
  const input = JSON.parse(s);
  const cw = input.context_window || {};
  const total = Number(cw.total_input_tokens) || 0;
  const size = Number(cw.context_window_size) || 0;
  const used = cw.used_percentage != null ? Number(cw.used_percentage) : null;
  // The window that percentage is measured against, worked back from Claude Code's own figures.
  const window = used > 0 && total > 0 ? Math.round((total * 100) / used) : size;
  try {
    const dir = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'devkit-context');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${String(input.session_id || 'unknown').replace(/[^A-Za-z0-9_-]/g, '_')}.json`),
      JSON.stringify({ total_input_tokens: total, window, at: new Date().toISOString() }));
  } catch { /* the line still prints */ }

  let branch = '';
  try {
    branch = execFileSync('git', ['branch', '--show-current'], {
      cwd: input.workspace?.current_dir || input.cwd || process.cwd(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000,
    }).trim();
  } catch { /* not a git repository */ }

  const pct = used != null ? Math.floor(used) : size ? Math.floor((total * 100) / size) : null;
  const ctx = pct == null ? 'ctx ?' : `ctx ${pct}%${pct > AGENT_PCT ? ' · hand off' : ''}`;
  const cost = Number(input.cost?.total_cost_usd);
  console.log([input.model?.display_name || '?', branch, ctx, Number.isFinite(cost) && cost > 0 ? `$${cost.toFixed(2)}` : '']
    .filter(Boolean).join(' | '));
}

try { await main(); } catch { console.log('ctx ?'); }
