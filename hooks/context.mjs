// How full the main conversation's context is, for the hooks that guard it.
// Ported from the owner's earlier project guard. Node only, no dependencies. Every caller fails open.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const num = (name, dflt) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v > 0 ? v : dflt;
};
export const AGENT_PCT = num('DEVKIT_AGENT_PCT', 85); // past this: no new agents, hand off
export const TELL_PCT = num('DEVKIT_TELL_PCT', 75);   // past this: Claude is told the level, and asks the owner once about a carry-over
export const FRESH_MIN = num('DEVKIT_HANDOFF_FRESH_MIN', 30);
export const HANDOFF_FILE = 'docs/HANDOFF.md';
// The level is measured against the auto-compact window, the point where Claude Code would compact by itself.
// Unknown size: the smaller standard window, so the guard refuses early, never late.
const FALLBACK_WINDOW = 200000;
const BYTES_PER_TOKEN = 12;
const TAIL_BYTES = 5 * 1024 * 1024;

export async function readStdinJson() {
  try {
    let s = '';
    for await (const chunk of process.stdin) s += chunk;
    const v = JSON.parse(s);
    return v && typeof v === 'object' ? v : null;
  } catch { return null; }
}

const claudeDir = () => process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
// The status line (when the owner has it on) leaves the exact reading here for the hooks.
export const stateDir = () => path.join(claudeDir(), 'devkit-context');
export const statePath = (sessionId) =>
  path.join(stateDir(), `${String(sessionId || 'unknown').replace(/[^A-Za-z0-9_-]/g, '_')}.json`);

const isToolResult = (content) => Array.isArray(content) && content.some((c) => c?.type === 'tool_result');

// -> {tokens, how, model, blockAt, lastPromptAt}. A missing file reads as zero.
export function readTranscript(transcriptPath) {
  const out = { tokens: 0, how: 'size of the transcript', model: null, blockAt: null, lastPromptAt: null };
  let text, bytes = 0;
  try {
    const fd = fs.openSync(transcriptPath, 'r');
    try {
      bytes = fs.fstatSync(fd).size;
      const start = Math.max(0, bytes - TAIL_BYTES);
      const buf = Buffer.alloc(bytes - start);
      fs.readSync(fd, buf, 0, buf.length, start);
      text = buf.toString('utf8');
      if (start > 0) text = text.slice(text.indexOf('\n') + 1); // drop the cut first line
    } finally { fs.closeSync(fd); }
  } catch { return out; }

  let usageFound = false;
  const lines = text.split('\n');
  for (let i = lines.length - 1; i >= 0 && !(usageFound && out.lastPromptAt); i--) {
    let l;
    try { l = JSON.parse(lines[i]); } catch { continue; }
    if (!l || l.isSidechain) continue; // an agent's own turns are not the main conversation
    if (!usageFound && l.type === 'assistant' && l.message?.usage && l.message.model !== '<synthetic>') {
      const u = l.message.usage;
      const sum = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
      if (sum > 0) {
        usageFound = true;
        Object.assign(out, { tokens: sum, how: 'the last reply\'s usage', model: l.message.model || null, blockAt: l.timestamp || null });
      }
    }
    if (!out.lastPromptAt && l.type === 'user' && !l.isMeta && !isToolResult(l.message?.content)) {
      out.lastPromptAt = l.timestamp || null;
    }
  }
  // An upper bound: bytes over-count tokens, so the guard refuses early, never late.
  if (!usageFound) out.tokens = Math.floor(bytes / BYTES_PER_TOKEN);
  return out;
}

// The auto-compact window the owner set: the environment first, then this model's setting, then the general one.
// "auto" and absent read as 0, because the size Claude Code then picks is not written anywhere a hook can read.
function settingsWindow(model) {
  const pos = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
  if (pos(process.env.CLAUDE_CODE_AUTO_COMPACT_WINDOW)) return pos(process.env.CLAUDE_CODE_AUTO_COMPACT_WINDOW);
  try {
    const s = JSON.parse(fs.readFileSync(path.join(claudeDir(), 'settings.json'), 'utf8'));
    return pos(s.modelSettings?.[model]?.autoCompactWindow) || pos(s.autoCompactWindow);
  } catch { return 0; }
}

export function measure(input) {
  const t = readTranscript(input?.transcript_path);
  let state = null;
  try { state = JSON.parse(fs.readFileSync(statePath(input?.session_id), 'utf8')); } catch {}
  const window = num('DEVKIT_CONTEXT_WINDOW', 0) || (state?.window > 0 ? state.window : 0)
    || settingsWindow(t.model) || FALLBACK_WINDOW;
  let { tokens, how } = t;
  // A /clear leaves a stale reading: the status line's counts only when newer than the transcript's and larger.
  const stateAt = Date.parse(state?.at);
  const newer = Number.isFinite(stateAt) && (!t.blockAt || stateAt > Date.parse(t.blockAt));
  if (newer && state.total_input_tokens > tokens) { tokens = state.total_input_tokens; how = 'the status line'; }
  return { tokens, how, window, usedPct: Math.floor((tokens * 100) / window), lastPromptAt: t.lastPromptAt };
}

export function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd();
}

// Fresh means written since the owner's last message, or in the last half hour.
export function handoffFresh(root, lastPromptAt) {
  try {
    const mtime = fs.statSync(path.join(root, HANDOFF_FILE)).mtimeMs;
    const prompt = Date.parse(lastPromptAt);
    return Date.now() - mtime < FRESH_MIN * 60 * 1000 || (Number.isFinite(prompt) && mtime > prompt);
  } catch { return false; }
}

const k = (n) => (n >= 1000000 ? `${(n / 1000000).toFixed(n % 1000000 ? 1 : 0)}M` : `${Math.round(n / 1000)}k`);
export const describe = (m) => `context is ${m.usedPct}% full (${k(m.tokens)} of ${k(m.window)} tokens, from ${m.how})`;
