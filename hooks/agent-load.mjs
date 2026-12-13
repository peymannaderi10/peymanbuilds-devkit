#!/usr/bin/env node
// Counts the agents running in a session and learns how many this machine keeps up with.
//   As a hook: SubagentStart adds one, SubagentStop takes one away.
//   As a module: pressure() says when the machine is short of room, refused() notes at what
//   count that happened, learned() gives the figure the session-start note passes on.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStdinJson, stateDir } from './context.mjs';

const num = (name, d) => (process.env[name] !== undefined && process.env[name] !== '' ? Number(process.env[name]) : d);
const mark = (id, kind) => path.join(stateDir(), `agents-${String(id || 'none').replace(/[^\w-]/g, '')}.${kind}`);
const size = (f) => { try { return fs.statSync(f).size; } catch { return 0; } };
const learnedPath = () => path.join(stateDir(), 'agent-load.json');
const readLearned = () => { try { return JSON.parse(fs.readFileSync(learnedPath(), 'utf8')); } catch { return { at: [] }; } };

// One byte appended per start and per stop: agents that start together cannot lose each other's count.
export function note(id, kind) { fs.mkdirSync(stateDir(), { recursive: true }); fs.appendFileSync(mark(id, kind), '.'); }
export const running = (id) => Math.max(0, size(mark(id, 'starts')) - size(mark(id, 'stops')));

// Short of room: free memory under the floor, or the processor busy past the ceiling.
// shortcut: two fixed thresholds for every machine; tune them per machine once there is data on what agents cost.
export async function pressure() {
  const freeMb = num('DEVKIT_FREE_MB', Math.round(os.freemem() / 1048576));
  const floorMb = num('DEVKIT_MIN_FREE_MB', 2048);
  if (freeMb < floorMb) return `${freeMb} MB of memory free, under the ${floorMb} MB floor`;
  const cpu = process.env.DEVKIT_CPU_PCT !== undefined ? Number(process.env.DEVKIT_CPU_PCT) : await cpuPct();
  const ceiling = num('DEVKIT_MAX_CPU_PCT', 90);
  return cpu > ceiling ? `the processor ${cpu}% busy, over the ${ceiling}% ceiling` : '';
}
async function cpuPct() {
  const snap = () => { let idle = 0, total = 0; for (const c of os.cpus()) { for (const v of Object.values(c.times)) total += v; idle += c.times.idle; } return { idle, total }; };
  const a = snap(); await new Promise((r) => setTimeout(r, 250)); const b = snap();
  return b.total > a.total ? Math.round(100 * (1 - (b.idle - a.idle) / (b.total - a.total))) : 0;
}

// The machine ran short with n agents running: keep the last ten such counts.
// With none running, something else is using the machine, and there is nothing to learn about agents.
export function refused(id) {
  const n = running(id);
  if (n > 0) { const l = readLearned(); l.at = [...(l.at || []), n].slice(-10); fs.mkdirSync(stateDir(), { recursive: true }); fs.writeFileSync(learnedPath(), JSON.stringify(l)); }
  return n;
}
// What it keeps up with: one under the average count at which it ran short. Nothing until that has happened twice.
export function learned() {
  const at = readLearned().at || [];
  return at.length < 2 ? 0 : Math.max(1, Math.round(at.reduce((a, b) => a + b, 0) / at.length) - 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const input = await readStdinJson();
    if (input?.hook_event_name === 'SubagentStart') note(input.session_id, 'starts');
    if (input?.hook_event_name === 'SubagentStop') note(input.session_id, 'stops');
  } catch { /* fail open: a broken counter must never stop an agent */ }
}
