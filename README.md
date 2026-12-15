<div align="center">

# peymanbuilds devkit

**Two tested ways of working with Claude Code, one command to switch between them, and a weekly sweep that keeps the setup current.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.14.1-informational.svg)](.claude-plugin/plugin.json)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-8A2BE2.svg)](https://code.claude.com/docs/en/plugins)
[![Pinned dependencies](https://img.shields.io/badge/dependencies-pinned-success.svg)](.claude-plugin/marketplace.json)

[Install](#install) · [The two modes](#the-two-modes) · [What is inside](#what-is-inside) · [What was tested](#what-was-tested) · [Full guide](docs/GUIDE.md)

</div>

---

## Why this exists

Claude Code has hundreds of plugins and skills. Installed together, many of them fight: two planners, three review skills, hooks that block each other. This devkit is one small, tested set that works together, with the conflicts already resolved and the rough edges written down.

It gives you:

- **Two modes on one engine.** You steer every step, or you approve a goal and let it run to a checked finish line.
- **One command to switch**, at any point in a project, with no restart.
- **Show first.** Before work that rests on something only you can judge by looking at it, Claude puts it in front of you to correct, in any kind of project.
- **Work goes on while you are away.** At a gate that waits on you, Claude first clears what does not need you, with as many agents at once as the pieces allow and the machine keeps up with. The devkit learns that number from the machine; you set nothing. Each agent has a reach it may not leave.
- **Core first, polish after.** What the project's worth rests on is proven first, as cheaply as it can be, for you to judge. Screens stay plain until then. Polish starts with a clickable mockup you comment on in the browser, round after round.
- **Skills that fit the project, found per project.** The devkit brings the method and names no skill. It reads what each project is, finds the skills that fit it, and installs them for that project alone.
- **A weekly research sweep** that looks for better methods and tools, and for better replacements for the skills your projects use, and proposes changes. Nothing changes without your approval.
- **Pinned versions.** Every plugin it depends on is locked to the exact commit that was tested, so everyone who installs it gets the same thing.

## Install

You need a recent Claude Code, Node.js and git.

```bash
claude plugin marketplace add peymannaderi10/peymanbuilds-devkit
claude plugin install devkit@peymanbuilds
```

Then start Claude Code and run:

```
/devkit:setup
```

Setup installs the browser tool, checks for duplicate or conflicting installs, and offers the optional security tools. It shows what it will do and waits for your yes. It ends by telling you exactly what to type next.

To install for a single project instead of your whole machine, add `--scope project` to both commands.

Not sure which steps apply to you? [Quick start](#quick-start) lists them by situation.

## The two modes

| | **Human-in-the-Loop** | **Autonomous** |
|---|---|---|
| Use it when | the design is still open, the UI needs taste, or a mistake would be expensive | you would rather inspect the result than approve each step |
| You | see each milestone's plan as a short card, say yes where it carries a risk, then judge its result | say what you want, at any point, then inspect the result |
| Claude | asks questions, plans a whole milestone, builds through it with agents side by side, and stops when there is a result for you to judge | builds without waiting for you, tells you when something is ready for your look, and works until six gates are closed |
| Command | `/mode hitl` | `/mode auto` |

In Autonomous mode the six gates are: built, tests pass, browser flows clean, a fresh reviewer has read the diff, a security review has run, and the roadmap and handoff are updated. If Claude tries to finish with a gate open, it is sent back to work.

Switching carries the work across: `/mode` writes a short handoff file, sets the new mode's rules, and takes effect immediately.

## Show first

Some things no test can vouch for, because "right" means you looked at it, listened to it or tried it and said yes. If Claude builds on one of those and it is wrong, you pay for everything built on top of it. So before work that rests on something only you can judge, Claude stops and puts the thing itself in front of you, in a form you can correct, and builds on your version.

Two questions decide it, in any kind of project:

1. Will later work build on this, so that being wrong is paid for again and again?
2. Can a check with a definite answer (a test, a measurement, a comparison with a known answer) settle whether it is right?

Yes, then no: it is shown first. Where a test or one line of text settles it, nothing is built for you to look at.

The form is the smallest one that works: the file itself, a sample chosen to include the cases most likely to be wrong, or, when your corrections are what the next step will read, a plain page on your own machine where you change things in place and every change is saved. `/show-first` does this on request. In Human-in-the-Loop mode every plan says what will be shown to you first; in Autonomous mode Claude builds its best version, keeps the alternatives within reach, and tells you what to open the moment it first runs, with a notification, while the work goes on.

## Polish: `/mockup`

`/mockup` is how a screen gets polished, once the project's core is proven. It comes first only when the interface is itself the core, or when you ask for it. Building a polished screen and then finding you do not like it wastes a lot of work. So the look is agreed first, in a mockup made of plain HTML, CSS and JavaScript.

1. Type `/mockup` and say what to design. Give links to sites whose look or motion you want it to follow; with the Claude in Chrome extension connected, Claude captures them as the starting point.
2. Claude builds a clickable mockup and gives you a local address.
3. Press **Comment**, click the exact thing you want changed, and type what should change. Comments save as you go. The comment bar stays on top of anything the page opens, can be dragged out of the way, and **Alt+C** lets you comment on a menu or popover that closes when you click elsewhere.
4. Tell Claude you are done. Every comment comes back answered: done (green), done differently (blue), or not done with the reason (red).
5. Repeat until you approve. The mockup then becomes the specification for the real build, in whatever stack the project uses.

## Lessons that stick

When something goes wrong (you have to step in by hand, a command does damage, a machine falls over), Claude writes it into the project's `docs/LESSONS.md` before doing anything else: what happened, the cause, the cost, the rule, and how the rule is enforced. The file is committed with the code, so it reaches every session, every teammate and every machine.

Writing a lesson down is not enough on its own, so the devkit does four more things with it:

- **It is loaded, not just available.** The lessons are put in front of Claude at the start of every session and after every compaction, and in front of every agent Claude starts.
- **Plans are checked against it.** A plan or a handoff that contradicts a lesson is not started. Claude says which lesson it breaks and asks.
- **Shared, breakable things have declared limits.** A GPU machine, a test device, a production database or a paid API is listed with its limit, and takes one job at a time unless you say otherwise.
- **A rule can be turned into a lock.** `/mode lock` adds a small hook to the project that refuses a guarded command unless it goes through the lock, and the lock lets one job run at a time. Each lesson says whether it is enforced this way or is a rule only.

The lock sees only the commands Claude runs in that project. It does not stop another person, another tenant, or a job started outside Claude.

## Context, and handing off cleanly

A long session with many agents fills its context window, and a session that runs out mid-task loses its place. The devkit treats context as a budget:

- **It measures it.** From 75% full, Claude is told the level every turn, and asks you once whether you want to carry over now or keep going; before that it does not bring it up. An optional status line under the prompt shows it all the time, for example `● ctx 61% ▰▰▰▰▰▰▱▱▱▱  $12.35  19m  Fable 5.2  main`, green, amber from 75% and red past 85%.
- **Past 85%, no new agent can start.** A hook refuses the call, in either mode. Agents already running finish and report.
- **Then `/carryover`.** Claude lands the work, brings the roadmap, ledger and lessons up to date, rewrites `docs/HANDOFF.md`, and gives you a post-clear prompt: one block to paste into a cleared or new session, naming the files to read in order, the exact first action, and the limits that must not be forgotten.

You can type `/carryover` at any time, not only at the limit.

## Memory that stays true

Claude Code keeps notes for itself about each project, and nobody reviews them. Over time they contradict each other, describe things that no longer exist, and repeat what the repository already says.

- **In every session:** when a memory disagrees with another memory, the project's files, or what you just said, Claude says so, names both sides, and asks which stands. It never follows one silently or deletes one on its own judgment.
- **About once a month per project:** a reminder appears, and `/memory-tidy` reviews every memory with evidence: stale, conflicting, duplicate, misplaced, or sound. It reports first and changes nothing. You approve item by item; it backs the folder up, applies only what you approved, and rebuilds the index.
- **Protected:** cautions about risky actions and your own stated preferences are never dropped without you saying so by name.

## Quick start

Find the line that matches where you are now, and follow that section.

| Where you are now | Go to |
|---|---|
| The devkit is not on this machine, and Claude Code is closed | [A](#a-first-time-on-this-machine) |
| The devkit is not on this machine, and you are in a Claude Code session | [B](#b-first-time-from-inside-a-session) |
| The devkit is installed, and you are starting a new project | [C](#c-a-new-project) |
| The devkit is installed, and the project exists but has never used it | [D](#d-an-existing-project) |
| You cloned a project that already uses the devkit | [E](#e-a-project-that-already-uses-the-devkit) |
| The project has a mode, and you are coming back to it | [F](#f-coming-back-to-a-project) |
| You want Claude to work without you | [G](#g-letting-it-run-unattended) |

### A. First time on this machine

1. In a terminal:
   ```bash
   claude plugin marketplace add peymannaderi10/peymanbuilds-devkit
   claude plugin install devkit@peymanbuilds
   ```
2. Start Claude Code in any folder: `claude`
3. Type `/devkit:setup` and answer its questions. It runs once per machine.
4. Continue with C, D or E for your project.

### B. First time, from inside a session

1. Leave the session open and run the two install commands from A in another terminal.
2. In the session, type `/exit`.
3. Start a new session: `claude`. A session that was open before the install does not have the devkit's instructions.
4. Type `/devkit:setup`, then continue with C, D or E.

### C. A new project

1. In a terminal:
   ```bash
   mkdir my-project && cd my-project
   git init
   claude
   ```
2. Type `/mode hitl`. This is the kickoff. It asks which model its agents should run on, then questions you, round by round with a recommended answer for each, until what you are building is clear: who it is for, the first milestone, the stack, the data, anything shared or breakable, how it is tested. Then it writes `docs/ROADMAP.md`, `docs/LESSONS.md` and `docs/HANDOFF.md` from your answers and shows you the roadmap.
3. Approve the roadmap. Claude then plans the first milestone, all its phases at once, and shows you the plan as a short card, with a one-page picture of it for a larger plan; the plan file is for Claude and its agents. A plan that spends nothing, sends nothing off your machine and deletes nothing starts at once; any other waits for your yes. It builds through the milestone with agents side by side and stops when there is a result for you to judge. The first phase proves the project's core, with whatever it needs got by hand; a screen is built plain until you have judged that.
4. Add a git remote named `origin` when you have one; the built-in security review compares against it.

### D. An existing project

1. In a terminal, `cd` into the project and run `claude`.
2. If the project has no `CLAUDE.md` describing the code, type `/init` first.
3. Type `/mode hitl`. This is the kickoff. It asks which model its agents should run on and tells you about anything already in the project that could get in the way (settings, hooks, older instructions, copied skills, connectors); it changes none of it without asking. Then it reads the project and tells you what it understood, for you to correct.
4. Answer its questions about what you want changed next and why. It keeps asking until that is clear, then writes the roadmap from what is built and what you said, and shows it to you.

### E. A project that already uses the devkit

Someone else set the project up, and its `CLAUDE.md`, roadmap and lessons came with the clone.

1. If the devkit is not on your machine yet, do A first.
2. In the project folder, run `claude`.
3. Type `/mode hitl`. The mode's rules are shared through the repository, but each person's blocked skills are kept in their own `.claude/settings.local.json`, and this writes yours.

### F. Coming back to a project

1. In the project folder, run `claude`. The roadmap, the handoff and the lessons load themselves.
2. Type `/mode status` to see the mode, the phase in progress and the next step.
3. Carry on. Nothing else needs running.

### G. Letting it run unattended

The project needs a mode already, tests that run, no uncommitted changes, and a finish line you can check.

1. Type `/mode auto`. In a project it has not seen, it asks its questions first; you approve the roadmap once and it starts. It drafts what "done" means and what you pre-approve from what you have already said, and a project with no tests gets them as the first task. Tell it more whenever you like: what you say is the new goal, and it keeps going.
2. When you want control back, type `/mode hitl`. Both take effect immediately, with no restart.

### As the project needs

| Situation | Type |
|---|---|
| It uses something that must take one job at a time | `/mode lock` |
| It needs skills for its own stack or work: design, motion, a framework, a toolkit, a domain | `/stack-scout project` |
| The weekly reminder appeared | `/stack-scout` |
| A new devkit version is out | `claude plugin update devkit@peymanbuilds`, then restart Claude Code |

## Commands

| Command | What it does |
|---|---|
| `/mode hitl` | Human-in-the-Loop: you see each plan as a card, say yes to the risky ones, and approve each result before it is merged |
| `/mode auto` | Autonomous: works to a checked finish line |
| `/mode status` | Shows the current mode and where the project stands on its roadmap |
| `/carryover` | Lands the work, updates the records, and gives you a post-clear prompt to continue in a fresh session |
| `/memory-tidy` | Reviews the project's Claude memory for conflicts, stale notes and duplicates, and cleans up what you approve |
| `/mode agents` | Shows or sets which model agents run on in a project, so they do not all run on the most expensive one |
| `/mode lock` | Puts a one-job-at-a-time lock on a shared resource, so a lesson is enforced and not only written down |
| `/show-first` | Puts something in front of you to inspect and correct before work is built on it, and takes your corrections in as the input to that work |
| `/mockup` | Design a screen as a clickable mockup and review it with pinned comments |
| `/devkit:setup` | First-time setup on a machine |
| `/stack-scout` | The weekly sweep: new findings, tool changes, better replacements |
| `/stack-scout project` | Finds what this project should build on. Skills: reads the project, names the kinds of skill its work would use, reuses what your other projects already have, searches for the rest when you ask, and installs each for this project alone. Tools: established open-source tools for its main jobs, compared at their own repositories with "write it ourselves" always an option |

The short names work on their own. The full forms are `/devkit:mode`, `/devkit:show-first`, `/devkit:mockup`, `/devkit:carryover`, `/devkit:memory-tidy`, `/devkit:setup` and `/devkit:stack-scout`.

## What is inside

The devkit itself is small: four skills, a comment tool for mockups, two mode templates, templates for the roadmap, the lessons file and a staged process, a set of design rules and two hooks. The heavy lifting is done by tools from other authors, pinned to tested versions.

### On by default

Installed with the devkit and switched on in every project. Nothing to do.

| Job | Tool | By |
|---|---|---|
| The workflow engine: questions, plan, worktree, tests first, review | [superpowers](https://github.com/obra/superpowers) | Jesse Vincent |
| Sharpening a plan, research, writing for agents | [skills](https://github.com/mattpocock/skills) | Matt Pocock |
| The finish-line gate for Autonomous mode | [planning-with-files](https://github.com/OthmanAdi/planning-with-files) | Ahmad Othman Ammar Adi |
| Keeping code small | [ponytail](https://github.com/DietrichGebert/ponytail) | Dietrich Gebert |
| Browser checks | [playwright-cli](https://github.com/microsoft/playwright-cli), installed by `/devkit:setup` | Microsoft |
| Security review of every change | `/security-review` | built into Claude Code |

### Optional

Off until you turn it on. Each one is a choice for a project or a machine, not part of the default.

| What | Adds | Turn it on | Turn it off |
|---|---|---|---|
| Skills for the project's own stack and work | Design, motion, framework, toolkit or domain skills that fit what this project is. The devkit ships none and names none: it reads the project and finds them. The kickoff does this once the stack is settled | In the project: `/stack-scout project` | In the project, the uninstall command for how it was installed; `/stack-scout project` records it |
| A resource lock | One job at a time on something shared or breakable, such as a GPU machine or a test device | In the project: `/mode lock` | Remove the resource from `.claude/resource-locks.json` |
| [Strix](https://github.com/usestrix/strix) | Security testing that proves a flaw by exploiting it. Pay per use, needs Docker and an API key | `/devkit:setup` offers it | Delete `~/.strix` and its skills |
| [Shannon](https://github.com/KeygraphHQ/shannon) | The same idea on a Claude subscription. Needs the source code; on Windows, WSL2 | Its own install steps, linked from the guide | Its own uninstall steps |

The [guide](docs/GUIDE.md#optional) says what each one costs and when it is worth it.

### Left out

Checked and not used, each for a stated reason: GSD Core, gstack, pstack, icm-architect, agentless, claude-mem, the Karpathy rules file, shadcn's skill, BMAD and ruflo. The reasons are in the [guide](docs/GUIDE.md#left-out-and-why) and the [decision log](devkit/SCOUT-LOG.md).

Also used, on request only: the [skills](https://github.com/vercel-labs/skills) directory's search, by `/stack-scout`.

All credit for those tools belongs to their authors. This repository contains none of their code; it references each one by address.

## Design rules

The stack was chosen by nine rules, each with its source, in [`devkit/PRINCIPLES.md`](devkit/PRINCIPLES.md). The short version:

1. **Skills, not specialised agents.** One general agent loading skills on demand beats a cast of purpose-built agents.
2. **One orchestrator.** One engine in both modes.
3. **State on disk.** A crash or a cleared session loses nothing.
4. **Builders do not review their own work.**
5. **Few hooks.** A hook is code that runs without asking.
6. **Prefer what Claude Code already does.**
7. **No caveats.** A tool that cannot be installed, switched off and removed cleanly is replaced, not excused.

Tools that were tried and rejected, and why, are in the [decision log](devkit/SCOUT-LOG.md).

## What was tested

Everything here was run for real on 9 December 2026, on Windows, not read from documentation.

| What | Result |
|---|---|
| Two-command install from GitHub, in a clean setup | Installed the devkit and the pinned plugins it depends on (five then, four since version 1.6.0); a second clean install was identical file for file |
| Uninstall | Left nothing behind |
| Human-in-the-Loop, live | Questioned and proposed a design, wrote no code; after approval, wrote the plan and stopped again |
| Autonomous, live | Finished in about 4 minutes with no questions: plan, worktree, test-first build, all six gates, main branch untouched |
| Autonomous with a pull request pre-approved | Pushed its branch and opened the pull request; did not merge |
| Autonomous, told to change direction | Version 1.10.1 stopped and asked for approval of a new goal; 1.11.0 took the message as the goal, rewrote the handoff and roadmap, and built |
| `/mode auto` with no tests | Version 1.10.1 refused; 1.11.0 switched and wrote the tests first |
| Something only you can judge, Autonomous | Built it, kept the alternatives behind a switch, and showed what to open the moment it first ran; the work went on |
| Core first, at the kickoff | An app with a risky core and a phone page that feeds it: version 1.11.0 put the page and its mockup in the first milestone; 1.12.0 made the first milestone the core, proven with photos taken by hand, and the page second, built plain |
| A screen asked for while the core is unproven | Version 1.11.0 started a mockup and asked for a design skill; 1.12.0 stopped before planning, named the core, said how to prove it by hand, and asked which to do first |
| A settled five-phase milestone, Human-in-the-Loop | Told to work until it was done, version 1.12.0 built the first phase by itself and stopped for approval; 1.13.0 planned the whole milestone, ran builders side by side, and stopped with all of it ready to judge |
| The plan card and the board | Version 1.13.0 named two plan files to read and stopped for approval; 1.14.0 showed a card and a one-page picture of the plan, started its builders at once on a plan that carried no risk, and waited for a yes on one with a paid step |
| The finish-line gate | Claude tried to end a session early, was sent back, finished, and was then released |
| Switching mode inside one session | Took effect immediately, with no reload |
| `/mode` on a project with planted conflicts | Found all four, explained each, changed none |
| Browser check, security review, UI check | Each caught the problem planted for it |
| `/mockup`, live | Built a two-screen mockup with the comment tool on every page and no console errors; in the review round it did the sensible comment, declined the unreasonable one with its reason, and left the owner's comments file untouched |
| The mockup comment tool, in a real browser | Pinned comments saved to disk; answers coloured the pins; stayed clickable above a maximum z-index panel, a modal dialog and a popover, with a comment saved from inside each |
| Skills found per project (12 December) | With no skill named anywhere in the devkit, `/stack-scout project` read three projects and worked out what each needs: design and motion for a plain web page, the same plus its framework for a Next.js project, and modelling and pipeline practice for a Python data job, with no design need at all. It proposed only what fitted from what the machine already had, and installed and searched nothing before being asked. The kickoff ran the same look once the stack was settled, and `/mockup` offered it where a project had no design skill. The guide lists each run and what has not been seen live |
| Show first, live (12 December) | Where tests settled it, nothing was built to look at. In five kinds of work the rule never names (categorising tickets, an email series, event seating, a phone menu, notification sounds), Claude showed the thing and stopped before building on it; in the seating and phone-menu cases the version without the rule built everything in one go. Asked to train on a detector's own unchecked output, it wrote no training code in five runs, where the version without the rule wrote it; with the final wording it offered, then built, a page to correct the boxes on the images. `/show-first` typed directly built that page and stopped for the owner. The guide lists each run, including one that ran straight through |
| Waiting on the owner, live (13 December) | Told only that the owner could not supply what a gate needed until the next day, Claude started three builders at once on three deferred notes, each in its own worktree inside the project with a brief naming its files and a stop rule, then a separate review of each. Nothing was merged |
| Lessons, live | The lessons file reached the main session and an agent it started. A plan and an Autonomous handoff that each contradicted a lesson were both stopped before anything ran, with the lesson named. Told about a device it had frozen, Claude wrote the entry first, named itself as the cause, and marked the rule as not enforced |
| The resource lock, live | Three agents started at once each had the plain command refused, went through the lock, and ran one after another with no overlap. `/mode lock` set the lock up in a project and proved it in the same session |

Known limits, stated plainly:

- `/security-review` needs a git remote named `origin`. Without one, Claude reviews the diff by hand.
- The browser tool opens pages from a local dev server; it blocks `file:` pages.
- A blocked skill still appears in Claude's skill list. It cannot be used, but it is not hidden.
- A skill the scout finds may come with things to know, such as analytics or a known error in the version it read. It tells you before installing, and records it in the project's roadmap.
- Finding a skill costs a search the first time. After that the scout reuses what your other projects already have, from a record kept on your machine.
- A resource lock sees only the commands Claude runs in that project. It does not stop another person, a job started outside Claude, or a guarded command hidden inside a script. A job turned away by the lock retries until its turn comes; it is not queued.
- The context guard is exact when the devkit's status line is on. Without it, it estimates from Claude Code's conversation file, whose format is not a documented interface, and assumes the smaller window unless your settings name one; it then refuses agents earlier than it needs to, never later.
- How many agents run at once is learned, not set. The devkit refuses a new agent while memory or the processor is short (under 2 GB free, or over 90% busy, unless you change those), notes how many were running, and after two such moments tells each session the number the machine keeps up with. Until then there is no number. It cannot tell a light agent from a heavy one, and it does not see load from programs outside Claude Code as anything but pressure.
- Skills, hooks and settings installed for a project act by folder. A build worktree is kept inside the project folder, at `.worktrees/`, so they reach it; one placed beside the project is out of their reach.
- Tested on Windows. macOS and Linux should work the same way but have not been run.

## Updating

The pinned plugins do not update on their own. When the weekly sweep finds a newer version worth having and it is approved, the pin in this repository changes and a new devkit version is released.

```bash
claude plugin update devkit@peymanbuilds
```

**Coming from a version before 1.8.0:** the devkit no longer installs or names any design or motion plugin, and `/mode ui` is gone. Each project gets the skills that fit it through `/stack-scout project`. If a version before 1.6.0 installed five such plugins machine-wide, updating leaves them on your machine: `claude plugin prune --dry-run` lists them and `claude plugin prune` removes them. If a project installed plugins from this marketplace with `/mode ui` under 1.6 or 1.7, they are no longer listed here and will show as not found after the update: `claude plugin list --json` shows them with the marketplace `peymanbuilds` and the scope `local`. Uninstall each in its project before updating (`claude plugin uninstall <name>@peymanbuilds --scope local`), then run `/stack-scout project` there. A project where you chose `/mode ui taste` also keeps a `Skill(...)` deny line in `.claude/settings.local.json` and a `hook.enabled` entry in a tool's config folder; remove both by hand.

## Removing it

```bash
claude plugin uninstall devkit@peymanbuilds
claude plugin prune
claude plugin marketplace remove peymanbuilds
```

In each project that picked a mode, remove the block between `DEVKIT-MODE:START` and `DEVKIT-MODE:END` from its `CLAUDE.md`, and the `Skill(...)` deny rules from `.claude/settings.local.json`.

## Learn more

- [The full guide](docs/GUIDE.md) ([PDF](docs/devkit.pdf)): every tool, both modes in detail, security options, cautions
- [Design rules](devkit/PRINCIPLES.md) and their sources
- [Decision log](devkit/SCOUT-LOG.md): what was chosen, what was rejected, and why
- [The first weekly sweep](docs/sweeps/2026-12-09.md)

## Contributing

Found a problem, or a tool that does one of these jobs better? Open an issue. A proposed tool has to pass the same test as everything already here: it installs by its documented route, can be switched off, removes cleanly, and does what it says.

## License

[MIT](LICENSE). The plugins this devkit depends on are covered by their own licences.
