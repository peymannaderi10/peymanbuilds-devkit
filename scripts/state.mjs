#!/usr/bin/env node
// Keeps the devkit's small bits of state in the plugin's data folder, which
// survives plugin updates. Claude Code treats that folder as sensitive for its
// file tools, so skills call this script instead of writing there directly.
//   node state.mjs <dataDir> setup-done            mark first-time setup as done
//   node state.mjs <dataDir> save-sweep <file>     file a sweep report and date the sweep
//   node state.mjs <dataDir> last-sweep            print the newest report's path, or "none"
//   node state.mjs <dataDir> memory-tidied <dir>   date this project's memory tidy, so the reminder waits
import fs from 'node:fs';
import path from 'node:path';

const [dataDir, cmd, arg] = process.argv.slice(2);
if (!dataDir || !cmd) {
  console.error('usage: state.mjs <dataDir> setup-done | save-sweep <file> | last-sweep | memory-tidied <projectDir>');
  process.exit(1);
}
const today = new Date().toLocaleDateString('en-CA'); // local date, YYYY-MM-DD
const sweeps = path.join(dataDir, 'sweeps');

if (cmd === 'setup-done') {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'setup-done'), today + '\n');
  console.log('setup marked as done');
} else if (cmd === 'save-sweep') {
  if (!arg || !fs.existsSync(arg)) { console.error(`report not found: ${arg}`); process.exit(1); }
  fs.mkdirSync(sweeps, { recursive: true });
  const dest = path.join(sweeps, `${today}.md`);
  fs.copyFileSync(arg, dest);
  fs.writeFileSync(path.join(dataDir, 'last-sweep'), today + '\n');
  console.log(`saved ${dest}`);
} else if (cmd === 'last-sweep') {
  const files = fs.existsSync(sweeps) ? fs.readdirSync(sweeps).filter((f) => f.endsWith('.md')).sort() : [];
  console.log(files.length ? path.join(sweeps, files[files.length - 1]) : 'none');
} else if (cmd === 'memory-tidied') {
  if (!arg) { console.error('usage: state.mjs <dataDir> memory-tidied <projectDir>'); process.exit(1); }
  const dir = path.join(dataDir, 'memory-tidy');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, path.resolve(arg).replace(/[^A-Za-z0-9]/g, '-')), today + '\n');
  console.log('memory tidy recorded');
} else {
  console.error(`unknown command: ${cmd}`);
  process.exit(1);
}
