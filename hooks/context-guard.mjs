#!/usr/bin/env node
// The context guard. One script, three hook events:
//   PreToolUse (Agent, Task, Workflow): past the limit, no new agents; none either while the machine is short of memory.
//   UserPromptSubmit: past the tell mark, give Claude the level; past the limit, tell it to hand off.
//   Stop: past the limit with no fresh handoff, send Claude back once to write it.
import os from 'node:os';
import { readStdinJson, measure, projectDir, handoffFresh, describe, AGENT_PCT, TELL_PCT, HANDOFF_FILE } from './context.mjs';

const HANDOFF = `Start no new agents. Let the agents already running report, then run /devkit:carryover: it brings the records up to date, ` +
  `rewrites ${HANDOFF_FILE} and gives the owner the prompt to paste after /clear.`;

async function main() {
  const input = await readStdinJson();
  if (!input) return;
  const m = measure(input);
  const event = input.hook_event_name;

  if (event === 'PreToolUse') {
    if (m.usedPct > AGENT_PCT) {
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny',
        permissionDecisionReason: `Devkit context guard: ${describe(m)}, past the ${AGENT_PCT}% limit for starting agents. ${HANDOFF}` } }));
      return;
    }
    // An agent runs remotely, but what it starts here (tests, a browser, a server) needs room.
    // shortcut: one fixed floor for every kind of agent; weigh light against heavy once real agents have been measured.
    const freeMb = Number(process.env.DEVKIT_FREE_MB) || Math.round(os.freemem() / 1048576);
    const floorMb = Number(process.env.DEVKIT_MIN_FREE_MB) || 2048;
    if (freeMb < floorMb) {
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny',
        permissionDecisionReason: `Devkit agent guard: this machine has ${freeMb} MB of memory free, under the ${floorMb} MB floor for starting another agent. Let a running agent finish first, or do this piece yourself. The owner can change the floor with DEVKIT_MIN_FREE_MB.` } }));
    }
    return;
  }

  if (event === 'UserPromptSubmit') {
    if (m.usedPct <= TELL_PCT) return;
    const over = m.usedPct > AGENT_PCT;
    console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: over
      ? `Devkit context guard: ${describe(m)}, past the ${AGENT_PCT}% limit. Tell the owner the level in your reply. ${HANDOFF}`
      : `Devkit context guard: ${describe(m)}. New agents are refused past ${AGENT_PCT}%. Mention the level to the owner when it passes a new ten (60, 70, 80), and keep agent reports short.` } }));
    return;
  }

  if (event === 'Stop') {
    if (m.usedPct <= AGENT_PCT) return;
    const fresh = handoffFresh(projectDir(input), m.lastPromptAt);
    if (!fresh && !input.stop_hook_active) { // once per stop, so a session that cannot write it is not held forever
      console.log(JSON.stringify({ decision: 'block',
        reason: `Devkit context guard: ${describe(m)}, past the ${AGENT_PCT}% limit, and ${HANDOFF_FILE} has not been rewritten since the owner's last message. ${HANDOFF} If agents are still running, say which and wait for them first.` }));
    } else {
      console.log(JSON.stringify({ systemMessage: `Devkit: ${describe(m)}. ${fresh ? 'The handoff is written: /clear, then paste the post-clear prompt.' : 'Ask for /devkit:carryover before going further.'}` }));
    }
  }
}

try { await main(); } catch { /* fail open: a broken guard must never stop work */ }
