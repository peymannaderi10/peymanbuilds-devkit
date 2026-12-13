#!/usr/bin/env node
// Keeps the devkit's small bits of state in the plugin's data folder, which
// survives plugin updates. Claude Code treats that folder as sensitive for its
// file tools, so skills call this script instead of writing there directly.
//   node state.mjs <dataDir> setup-done            mark first-time setup as done
//   node state.mjs <dataDir> save-sweep <file>     file a sweep report and date the sweep
//   node state.mjs <dataDir> last-sweep            print the newest report's path, or "none"
//   node state.mjs <dataDir> memory-tidied <dir>   date this project's memory tidy, so the reminder waits
//   node state.mjs <dataDir> skill-added <dir> <name> <source> <job>   record a skill or plugin installed for one project, and what it is for
//   node state.mjs <dataDir> skill-removed <dir> <name>          forget it again
//   node state.mjs <dataDir> project-skills        print what is installed in which project, for the weekly sweep
import fs from 'node:fs';
import path from 'node:path';

const [dataDir, cmd, arg, name, source, job] = process.argv.slice(2);
if (!dataDir || !cmd) {
  console.error('usage: state.mjs <dataDir> setup-done | save-sweep <file> | last-sweep | memory-tidied <projectDir> | skill-added <projectDir> <name> <source> <job> | skill-removed <projectDir> <name> | project-skills');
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
} else if (cmd === 'skill-added' || cmd === 'skill-removed' || cmd === 'project-skills') {
  // One list for the machine: which project has which skill, where it came from, and since when.
  const file = path.join(dataDir, 'project-skills.json');
  let list = [];
  try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* no record yet */ }
  if (cmd === 'project-skills') {
    list = list.filter((e) => fs.existsSync(e.project)); // a project that was deleted drops out
    console.log(list.length ? JSON.stringify(list, null, 2) : 'none');
  } else {
    if (!arg || !name || (cmd === 'skill-added' && !(source && job))) { console.error('usage: state.mjs <dataDir> skill-added <projectDir> <name> <source> <job> | skill-removed <projectDir> <name>'); process.exit(1); }
    const project = path.resolve(arg);
    list = list.filter((e) => !(e.project === project && e.name === name));
    if (cmd === 'skill-added') list.push({ project, name, job, source, since: today });
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(list, null, 2) + '\n');
    console.log(cmd === 'skill-added' ? `recorded ${name} for ${project}` : `forgot ${name} for ${project}`);
  }
} else {
  console.error(`unknown command: ${cmd}`);
  process.exit(1);
}
