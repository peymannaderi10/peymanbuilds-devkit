# The devkit guide

The full guide to the peymanbuilds devkit. For the short version, see the [README](../README.md).

Two ways of working with Claude Code, one command to switch between them, and a weekly check that keeps the setup current.

Every tool and command here was checked against its own repository on 9 December 2026.

## The idea

A project runs in one of two modes:

| | **Human-in-the-Loop** | **Autonomous** |
|---|---|---|
| Use it when | the design is still open, the UI needs taste, or a mistake would be expensive | the goal is clear and checkable: a migration, a bug sweep, a well-specified feature |
| You | approve each plan and each diff | approve the goal, then read the result |
| Claude | plans, builds one phase, stops for you | works until the tests, browser checks and review all pass |
| Engine | superpowers, with you at every gate | superpowers, with a finish-line gate that will not let the session end early |

Both modes run on the same engine and the same supporting skills. Nothing useful is held back from either mode. What changes is who is at the gates: you, or a gated checklist that must be complete before the session can end. `/mode hitl` and `/mode auto` switch at any point, mid-session included, and the work carries across.

Once a week, `/stack-scout` researches new findings and better tools and proposes updates, so the setup keeps improving.

## Design rules

These decided what is in the stack. The full list, with sources, is in [`devkit/PRINCIPLES.md`](../devkit/PRINCIPLES.md), and the weekly sweep keeps it current. Every decision so far is in [`devkit/SCOUT-LOG.md`](../devkit/SCOUT-LOG.md).

1. **Skills, not specialised agents.** Anthropic's finding ("Don't Build Agents, Build Skills Instead") is that one general agent loading skill folders on demand does better than a cast of purpose-built agents. Everything below is a skill or a small plugin. Persona frameworks and agent swarms are left out for this reason.
2. **One orchestrator.** One engine runs the work in both modes. Two planning systems in one session means two sets of hooks and two sets of instructions.
3. **State on disk.** A crash or a `/clear` loses nothing. Every project keeps one roadmap file that shows where it stands.
4. **Builders do not review their own work.**
5. **Few hooks.** A hook is code that runs on every turn without asking.
6. **Prefer what Claude Code already does.**
7. **No caveats.** A tool that cannot be installed, switched off and removed cleanly is replaced, not excused. The weekly sweep tests every candidate that way before proposing it.

## The stack

### Always on

| Job | Tool | Why |
|---|---|---|
| Keep code small | [ponytail](https://github.com/DietrichGebert/ponytail) | Stops over-engineering. `/ponytail-review` checks a diff for it. |
| Browser checks | [playwright-cli](https://github.com/microsoft/playwright-cli) | Drives a real browser from the shell: opens pages from your local dev server, clicks through flows, reads console errors and failed requests, takes screenshots. Uses far less context than a browser MCP server. |

### The engine, in both modes

| Job | Tool | Why |
|---|---|---|
| Engine | [superpowers](https://github.com/obra/superpowers) | Asks questions until the design is clear, writes a plan, builds in a git worktree with tests first, and has a fresh subagent review the result. |

### Supporting skills, in both modes

| Job | Tool | Why |
|---|---|---|
| Sharpening and research | [mattpocock/skills](https://github.com/mattpocock/skills) | `/grill-me` and `/grill-with-docs` question a plan until it holds up. `research` answers questions from primary sources. `domain-modeling` and `codebase-design` help with naming and module design. `prototype` builds a throwaway to settle a design question. `writing-for-agents` guides the wording of any skill, `CLAUDE.md` or `AGENTS.md`. |

Two tools doing the same job is a collision, so `/mode` blocks the few skills in this pack that duplicate the engine: its own test-first, bug-diagnosis and code-review skills. In Autonomous mode it also blocks `grilling`, because that skill stops to interview you. Everything else in the pack is available in both modes.

### What Autonomous adds

| Job | Tool | Why |
|---|---|---|
| The finish line | [planning-with-files](https://github.com/OthmanAdi/planning-with-files) | A gated plan whose phases are the six gates: built, tests, browser, review, security, recorded. If Claude tries to end the session with a gate open, it is sent back to finish. |

Build progress itself is tracked by superpowers, in one place. The gated plan holds only the finish line, so there are not two plans to keep in step.

In Human-in-the-Loop this gate is off, because there you are the gate: Claude must be able to stop and wait for your approval.

### Building know-how as files, not agents

No extra tool is needed for this. Both parts come with the devkit.

| You want to capture | Use | What you get |
|---|---|---|
| One piece of know-how: a procedure, a checklist, a house style | superpowers' `writing-skills`, with `writing-for-agents` for the wording | A skill folder, tested against a fresh subagent before you rely on it |
| A job with several steps or "roles" | The devkit's `PROCESS.md` template | A folder with a one-screen map and numbered stages. Each stage has its instructions, its output folder, and a `check.md` whose first line is `pass` or `fail`. Status is whatever is on disk |

### Security checks

Three levels. The first is built in and used in both modes. The other two are optional; pick the one that matches how you pay for AI.

| Level | Tool | Runs on | What it does |
|---|---|---|---|
| Every change | `/security-review` (built into Claude Code) | Your Claude login. Nothing to install | Reads your pending changes for vulnerabilities. Works on any code in any language. It does not attack anything. It needs an `origin` remote to compare against; in a repository without one, Claude reviews the diff by hand |
| Proof by exploit | [Shannon](https://github.com/KeygraphHQ/shannon) | Your Claude Pro or Max subscription, or an API key | Reads the source, then attacks the running app and reports only what it could exploit. Web apps and APIs. Needs the source code, Docker and Node.js 22+. On Windows it needs WSL2. A run takes about 1 to 1.5 hours |
| Proof by exploit | [Strix](https://github.com/usestrix/strix) | A separate pay-per-use API key | The same idea, and it can also test from outside without the source. Web apps, APIs, codebases and cloud configuration. Needs Docker |

**Shannon or Strix?** Both prove a vulnerability by exploiting it. The differences:

| | Shannon | Strix |
|---|---|---|
| Cost | Included in a Claude Pro or Max subscription | Extra: pay per use through an API key. Set a ceiling with `--max-budget` |
| Needs your source code | Yes | No. It can also test a running app from outside, the way an attacker would |
| What it covers | Injection, XSS, SSRF, broken login and broken permissions | Those, plus business-logic flaws, client-side attacks, API-specific checks, and cloud and infrastructure misconfiguration |
| Windows | Only under WSL2 | Runs directly |
| Limits on a run | Your subscription allowance; Anthropic's safety checks can stop it | Your budget |

Start with Shannon if you already pay for Claude and have the source code. Pay for Strix when you need what Shannon does not do: testing without the source, the wider list of checks, cloud configuration, or running on Windows without WSL2.

Shannon and Strix are for **web applications and APIs**. Neither one's documentation claims mobile apps, desktop apps, command-line tools, libraries or games, so for those use `/security-review`. Neither states which programming languages it supports.

### Optional

Everything above is on by default. Everything here is off until you turn it on.

| What | Turn it on | Turn it off | Worth it when |
|---|---|---|---|
| The web interface set | In the project: `/mode ui web`, then `/reload-plugins` | `/mode ui off`, then `/reload-plugins` | the project has an interface built with HTML and CSS |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | In the project: `/mode ui taste` or `/mode ui both`, then `/reload-plugins` | `/mode ui web`, then `/reload-plugins` | the project is a marketing or company website |
| A resource lock | In the project: `/mode lock` | Remove the resource from `.claude/resource-locks.json`; remove the hook from `.claude/settings.json` when the list is empty | the project uses something shared or breakable that must take one job at a time |
| Skills for your own stack | In the project: `/stack-scout project` | `npx skills remove <skill> -a claude-code` in the project | the project is built in something the devkit's skills do not cover |
| [Strix](https://github.com/usestrix/strix) | `/devkit:setup` offers it. It needs Docker running, and the `STRIX_LLM` and `LLM_API_KEY` variables set | Delete `~/.strix` and the Strix skill folders under `~/.claude/skills` | you want a flaw proved by exploit and pay for AI through an API key |
| [Shannon](https://github.com/KeygraphHQ/shannon) | Follow its README. On Windows it runs only under WSL2 | Follow its README | you want the same on a Claude subscription and have the source code |

**The web interface set.** The devkit's core is the same for every kind of project: an AI pipeline, a command-line tool and a web application all get the engine, the lessons, the roadmap and the carry-over. The design and motion skills are different: they only help a project whose interface is built with HTML and CSS. So they are a set that a project turns on, and a project without a web interface never loads them.

| In the set | Job |
|---|---|
| [impeccable](https://github.com/pbakaus/impeccable) | The design skill. Catches generic-looking UI as files are edited. `/impeccable critique`, `polish`, `audit` |
| [transitions.dev](https://github.com/Jakubantalik/transitions.dev) (two plugins) | Ready-made CSS transitions, and tuning existing motion against one scale |
| [react-view-transitions](https://github.com/vercel-labs/agent-skills) | Screen-to-screen transitions in React 19.3+ or the Next.js App Router |
| [gsap-skills](https://github.com/greensock/gsap-skills) | Timelines, scroll effects and SVG drawing. It has known errors in a few ScrollTrigger and timeline details, so Claude is told to check those against GSAP's current documentation |

`/mode ui web` installs them for the one project, pinned, after telling you what each brings and waiting for your yes. The kickoff offers the set when its questions show a web interface, and `/mockup` offers it when it finds no design skill. `/mode ui off` takes them out again. An interface built in another toolkit uses `/stack-scout project` instead.

If you installed a devkit version before 1.6.0, these five plugins are on your machine at user scope and load in every project. Updating the devkit leaves them there and they keep working. Two ways to bring such a machine in line, both your call:

- `claude plugin prune --dry-run` lists them, and `claude plugin prune` removes them from the machine. After that, `/mode ui web` turns the set on in each project that has a web interface.
- Or keep them, and let `/mode ui off` switch them off in the projects that have no web interface. It does that for the one project and leaves the install alone.

**impeccable or taste-skill?** They overlap on "make this page look good", and differ in ways that matter:

| | impeccable | taste-skill |
|---|---|---|
| Covers | Any interface: app screens, dashboards, components, native screens, websites | Marketing and company websites only |
| Works by | Critique, audit and polish commands, plus a check that flags generic-looking UI as files are edited | Building the page from its own kit of layouts, photographs, effects and motion, one section per screen |
| Checks | A design review you can ask for at any time | Its own browser checks at four screen widths, and a finish gate that holds the session until they pass |
| Weight | Light | About 40 MB; needs Node 22 or newer and Chrome, Edge or Chromium |
| On | In a project where you choose `/mode ui web` or `both` | In a project where you choose `/mode ui taste` or `both` |

Use impeccable alone for an application. Use taste-skill, alone or with impeccable, for a marketing or company site. With both on, taste-skill builds the marketing pages and impeccable reviews them and handles the app screens; they are never both the builder of one page.

Things to know about taste-skill before turning it on: while it is in use its finish gate can hold a session for up to ten minutes; its browser checks load whatever the page references from the network; and the pinned version, 2.5.1, has an open report about its local preview servers (their issue 202), fixed upstream but not yet released. The weekly sweep watches for that release. A separate report (their issue 251) says a scanner flagged a bundled file as malicious; that file and the two flagged addresses are not in the pinned version, which was checked file by file.

### Left out, and why

- **GSD Core:** its plugin listing pointed at a branch that did not exist, so it could only be installed machine-wide, with 19 hooks in every project. superpowers and the roadmap file cover what it did.
- **gstack:** its plugin is only an installer; the real tool goes into global settings by its own script.
- **icm-architect:** four bugs reproduced in its checking scripts, unfixed upstream. The devkit's own process template and superpowers' `writing-skills` replaced it. **agentless**, by the same author, was dropped with it.
- **[claude-mem](https://github.com/thedotmack/claude-mem):** searchable memory of past sessions. It records all tool use, runs a background service, and has analytics on by default. On the machine this devkit was built on, uninstalling it left its background worker running and its data folder locked until the worker was stopped by hand, so it does not remove cleanly. The lessons file and Claude Code's built-in memory cover the need.
- **pstack** (in cursor/plugins): a whole workflow of its own, with 60 skills and 2 agents behind one entry skill and 22 playbooks, built for Cursor with a Claude Code adapter. It would be a second engine beside superpowers. Read at its repository; not installed or tested.
- **andrej-karpathy-skills:** one rules file that does the same job as ponytail with less. One tool per job.
- **shadcn's skill:** it downloads and runs the latest package every time it loads, so it cannot be pinned. shadcn's components work the normal way without it.
- **BMAD-METHOD** and **ruflo:** a cast of role-playing agents, and an agent swarm. Both run against rule 1.
- **A second engine "on top"**: no. One engine, two modes.
- **Any large always-on bundle** of agents, hooks and commands: it overlaps with the engine. Switch it off in projects that use this devkit.

## Install

**What you need first:** a recent Claude Code, Node.js and git. Docker is needed only for the optional exploit scans.

Two commands:

```
claude plugin marketplace add peymannaderi10/peymanbuilds-devkit
claude plugin install devkit@peymanbuilds
```

That installs the devkit and the four plugins it depends on (superpowers, Matt Pocock's skills, planning-with-files and ponytail), each pinned to the exact version that was tested. Add `--scope project` to both commands to install for one project only; teammates who clone the repository are then offered the same plugins.

Then start Claude Code and type `/devkit:setup`. It installs the browser tool, checks for duplicate or conflicting installs, offers the optional security tools, and finishes by telling you exactly what to type next. It shows what it will do and waits for your yes before changing anything.

**Each project should have a git remote named `origin`** (for example on GitHub). The built-in `/security-review` compares your changes against it and will not load without one. Without a remote the modes still work, and Claude reviews the changes by hand, but the built-in reviewer is the better check.

**Updates.** The third-party plugins do not update on their own. When the weekly sweep finds a newer version worth having and the maintainer approves it, the pin in this repository changes and a new devkit version is released. `claude plugin update devkit@peymanbuilds` then brings you up to date.

## Quick start

Do the install above once. After that, every project starts the same way. The commands can be typed short, as below, or in full as `/devkit:mode`, `/devkit:stack-scout` and `/devkit:setup`.

**Set ponytail once**

Ponytail is the strip above the prompt. It keeps code small. Set it like this and leave it:

1. Click **Details** on the right of the strip. It opens the full view.
2. In the row `off lite full ultra`, click **full**. The brackets `[ ]` show which one is active.
3. Click **Compact** to fold the strip back to one line.

Each click on a level sends a message to Claude and uses a turn, so pick once and leave it.

What the other controls do, if you want to change something later:

| Control | What it does |
|---|---|
| `off` | Ponytail does nothing |
| `lite` | Builds what you asked and mentions a smaller option in one line |
| `full` | Recommended. Always takes the smallest change that fully solves the task |
| `ultra` | Also pushes back on parts of the request that are not needed. For badly bloated code |
| **Review** | Checks your current changes for bugs, security problems, missing tests and code to cut. Use it before you approve or merge |
| **Audit** | The same check across the whole repository. Occasional health check |
| **Board** | Opens a local page with cost, time and tokens across your projects |
| **Copy** | Copies the current task as Markdown |
| **Details** / **Compact** | Open or fold the strip |
| `/ponytail band` | Hide or show the strip. Ponytail keeps working either way |

The numbers on the strip (cost, tokens, agent time, tests) are information only. They stay on your machine.

**The other tools**

Ponytail is the only tool with a setting to choose. The rest work as installed. A few have a one-time step, per project, when you first use them:

| Tool | One-time step | When |
|---|---|---|
| impeccable | `/impeccable init` | Once in a project where the web interface set is on (`/mode ui web`). It learns who the product is for |
| Matt Pocock's skills | none. **Do not run `/setup-matt-pocock-skills`** | That command sets up his own spec, ticket and build workflow, which does the same job as the engine. Running both gives a project two planning systems. This devkit uses only `/grill-me` and `/grill-with-docs` from his pack, and they need no setup. Run his setup only if you have decided to use his workflow instead of this one in that project |
| `/security-review` | none | Built in. Run it before merging; it checks your changes for vulnerabilities |
| Strix | set `STRIX_LLM` and `LLM_API_KEY`, and have Docker running | Only if you want exploit-proof scans paid by API key |
| Shannon | Docker, Node.js 22+, WSL2 on Windows; `claude setup-token` into `SHANNON_AI_API_KEY` | Only if you want exploit-proof scans on your Claude subscription. Use it or Strix, not both |
| superpowers, planning-with-files, playwright-cli | none | |

**A new project**

1. Create the folder, run `git init`, add a remote named `origin`, and open Claude Code in it.
2. Type `/mode hitl`.
3. Say what you want to build. Claude asks questions first, then writes a plan.
4. Approve the plan. Claude builds it step by step and stops for you at each checkpoint.

**An existing project**

1. Open Claude Code in the project.
2. If the repository carries its own copies of skills, agents, commands or hooks, move them out first. Shared tooling lives in the global setup only.
3. Type `/mode hitl`.
4. If the project has no `CLAUDE.md`, type `/init` so Claude maps the code first.
5. Say what you want to change. Claude reads the code, asks questions, then writes a plan for you to approve.
6. If the project's `CLAUDE.md` describes an older way of working, trim it to facts about the project. The mode section now says how work is run.

**Either kind, when the goal is clear and testable**

1. Type `/mode auto`. It writes the goal and what "done" means into `docs/HANDOFF.md` with you.
2. Let it work.
3. Type `/mode hitl` to take control back.

**Every week:** run `/stack-scout` when the reminder appears, and approve or decline each proposal.

## Show first

Claude can test code. It cannot test whether a thing is what you meant when "right" is something only you can see, hear or feel by trying it. When work is built on such a thing and it turns out wrong, the cost is everything built on top of it, and usually a session that has drifted a long way before anyone notices.

So the devkit gives Claude one rule for every kind of project. Before work that will rest on something only you can judge by looking at it, listening to it or trying it, Claude stops and puts the thing itself in front of you, in a form you can inspect and correct, and builds on your version.

**Two questions decide it.** They are the whole rule; no list of project types is part of it.

1. Will later work build on this, so that being wrong is paid for again and again?
2. Can a check with a definite answer settle whether it is right: a test, a measurement, a comparison with a known answer? Claude's own impression of how something looks, sounds or reads does not count as such a check.

Yes, then no: it is shown first. If a check settles it, Claude runs the check. If nothing is built on it, Claude says so in a line. Building something for you to look at when it was not needed is its own kind of drift, so the rule cuts both ways.

**The form comes from the thing.** `/show-first` takes the smallest form that works, and that is two choices.

What you are shown:

- the thing itself, where it exists as something you can open, with what to look at;
- a sample, where it is many of one kind, chosen to include the cases most likely to be wrong, with how it was chosen;
- a stand-in, where the thing does not exist yet and building it is the expensive part: the cheapest one that would expose a wrong direction. For a screen that is `/mockup`.

How your answer comes back:

- as a yes or a remark in chat, where that is all the next step needs;
- as corrections, where the next step will read your version of the thing. Then you get a plain page on your own machine that shows each item the way it will be used, lets you remove, add and change items in place, and saves every change to a file beside what it shows. You are not asked to describe corrections in words or to edit a data file by hand. The page is an internal tool, built plainly, with no design skill.

**Then Claude stops,** tells you what you are looking at, what to look for and what it will build once you answer, and waits.

**Your answer is taken in properly.** Claude turns your version into what the next step reads and keeps what it showed beside it. If your corrections share a pattern, it fixes the step that produced the thing before you correct the rest by hand. It records what you confirmed in the roadmap. Your yes covers what you saw: when the thing is made again or grows, the new part is shown, not assumed.

**In the modes.** In Human-in-the-Loop, every plan carries a "Shown first" line naming what you will be shown before the tasks that rest on it, or saying that nothing needs your look. In Autonomous mode, Claude does the work that does not rest on the unseen thing, prepares it for your look, says so in the handoff and stops there. The kickoff asks what in the project only you can judge, and each one becomes a step of its own in the roadmap.

## Design first: the mockup

The mockup is the show-first rule for screens. Building a real screen and then finding the owner does not like it wastes a great deal of work. `/mockup` agrees the look first, in plain HTML, CSS and JavaScript with no framework and no build step. It is for anything a person will look at or use: a web page, a desktop or mobile screen, a dashboard, a report.

- **The design skill comes first.** Before anything is drawn, Claude loads the project's design skill and makes sure `PRODUCT.md` says who the product is for, asking you if it does not. A mockup built without that comes out generic, however good the reference. Where the set is off and the product has a web interface, Claude asks whether to turn it on first. For any other kind of interface it says nothing about the set and builds the mockup from your answers, your references and your comments.
- **One screen first.** Claude builds the single most important screen, shows it to you and asks whether the direction is right. The rest is built only after you answer, so a wrong direction costs one screen.
- **References.** Give links to sites whose look, layout or motion you want. With the Claude in Chrome extension connected, Claude opens each one in your browser and recreates it as a single local file, animations included, to use as the starting point for your own screens. Without the extension it works from screenshots.
- **The mockup** lives in `docs/mockups/<name>/`: one HTML file per screen, real-looking content, working navigation, and the design tokens (colours, type, spacing, timings) at the top of the stylesheet.
- **Reviewing.** Claude serves it on your own machine and gives you the address. Press **Comment**, click the exact thing you want changed, type what should change. Comments are saved to `comments.json` in the mockup's folder as you make them, so nothing is copied into the chat.
- **Never covered.** The comment bar sits above anything the page opens, moves inside a modal dialog while one is open, and can be dragged by its grip. **Alt+C** starts a comment from the keyboard, which is how to comment on a menu or popover that closes when you click elsewhere.
- **Answers.** Every comment is answered: done, done differently (with how and why), or not done (with why). The pins turn green, blue or red. Press **Start next round** and comment again.
- **Approval.** When you say it is right, Claude writes `APPROVED.md` with the screens, tokens, components and motion. That is the specification for the real build, in whatever stack the project uses.

## What a project builds on

`/stack-scout project` answers two questions for one project. It never changes the devkit.

**Tools to build on.** Writing from scratch what a well-kept open-source project already does costs time and money, and you should not have to be the one who knows the tool exists. The kickoff offers this look once, after the stack is settled, and `/mode` offers it again before planning a phase with a job big enough to matter.

- It names the two or three main jobs, and asks before researching.
- For each job it compares up to three established tools, read at their own repositories and documentation: what each saves, who maintains it and when it last released, its licence against how the project will be used, what adopting it costs, and the open issues that bear on this use.
- "Write it ourselves" is always a row in the table. A tool you or Claude already named is compared like the rest.
- You decide. Each decision goes in the roadmap with its reason. Nothing is installed by the look itself.

**Skills for your own stack.** The devkit's web interface set is for the web. A project built in something else, such as a Rust desktop toolkit, SwiftUI, Flutter or a game engine, needs skills of its own. `/stack-scout project` reads the project's stack and says what is missing. Then it asks before spending anything: do you already have a library in mind, are your reference links enough, or shall it look for options? For how a screen should look, the style guide taken from your references plus the approved mockup is usually enough, and no extra skill is needed. If you do ask it to look, it searches the skills.sh directory (with a pinned version of its tool and analytics off), treats what it finds as leads, checks each against its GitHub stars and maintainers because install counts can be inflated, and brings back at most three options per gap, the established ones first. It reads the chosen skill at a specific commit before proposing it, puts the chosen one through the same test as everything in the devkit, and installs it for that project alone. If no stack has been chosen yet, it lays out realistic options and lets you choose.

## The roadmap

superpowers works one piece of work at a time. To keep the whole project in view, every project has one file, `docs/ROADMAP.md`: the goal, the milestones, the phases inside each, and the status of every phase, with links to that phase's spec and plan. It fits on one screen.

- `/mode` writes it at the end of a project's kickoff, from your answers, and shows it to you for approval.
- Claude reads it at the start of every session and updates it whenever a phase starts, goes to review, or finishes.
- `/mode status` tells you the current milestone, the phase in progress and the next step.
- Adding or reordering phases is your decision. Claude proposes; it does not add them.

For an existing codebase, run Claude Code's built-in `/init` first if the project has no `CLAUDE.md`. It maps the code, and the roadmap is then drafted from what is already built.

## Lessons

Every project has one file, `docs/LESSONS.md`, for what has gone wrong and the rule that came out of it. It has two parts: a table of shared resources with their limits, and the lessons themselves, each in the same shape: what happened, the cause, the cost, the rule, and how the rule is enforced.

- `/mode` creates it during a project's kickoff, from what you say the project uses that breaks, costs money or is shared.
- Claude writes an entry the moment something goes wrong: you had to step in by hand, a command did damage, hardware or a service fell over, or the same mistake happened twice. It does this before any other work, in any project, with or without a mode.
- The file is loaded into every session at the start and after every compaction, and into every agent Claude starts. It is cut at about 8,000 characters, so keep entries short.
- Before a plan reaches you it carries a **Lessons that apply** line. A plan, a handoff or an instruction that contradicts a lesson is not started: Claude says which lesson it breaks and asks. In Autonomous mode this check happens before any work, and a conflict stops the run.
- Anything in the shared-resources table takes one job at a time. If something shared or physical stops answering during an Autonomous run, the run stops and waits for you.

**Locks.** A written rule is a reminder, and a reminder can be missed. `/mode lock` turns a rule about a shared resource into a block. With your approval it adds three things to the project: a small script under `.claude/hooks/`, a list of guarded commands in `.claude/resource-locks.json`, and a hook in `.claude/settings.json`. From then on a guarded command is refused unless it is run through the lock, and the lock lets one job run at a time; a second job is told who holds it and since when. The files live in the repository, so the lock also works for people who do not have the devkit.

What a lock does not do: it sees only the commands Claude runs in that project. It does not stop another person, another tenant, a job started outside Claude, or a guarded command hidden inside a script. Every lesson states whether it is enforced by a lock or is a rule only, so the weak ones are visible.

## Context, and handing off

Most of a long session's context goes on agent reports read whole. When the window fills, Claude Code compacts the conversation, and detail is lost at a moment nobody chose. The devkit makes that moment a decision.

**Why clear and carry over, and not compact.** Compaction summarises the conversation at a moment nobody chose, and a detail that mattered can go with it. Anthropic's own guidance points the same way as a carry-over: its prompting guide says to consider a brand-new context window over compaction, because current models recover state well from files, and to be prescriptive about how the new session starts; its write-up on long-running agents found compaction alone was not enough and had each session leave a progress file and commits for the next; and Claude Code's best-practices page recommends `/clear` between tasks for focus and cost, noting that `/compact` on a long session is itself a large request. So the devkit does not use automatic compaction at all. A hook refuses it when Claude Code triggers it and sends Claude to `/carryover`; `/devkit:setup` offers to switch **Auto-compact** off in your settings, which also switches idle compaction off; and a note at session start says so while it is still on. A `/compact` you type yourself still works, and after one the lessons file, `CLAUDE.md` and the standing instructions all reload.

Sources: [Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents), [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), [Claude Code best practices](https://code.claude.com/docs/en/best-practices), [what survives compaction](https://code.claude.com/docs/en/context-window). Read 12 December 2026.

**Measuring.** A hook works out how full the main conversation is, against the auto-compact window (the point where Claude Code would compact by itself). From 50% Claude is given the level on every turn, and it tells you when it passes 60, 70 and 80%.

**The status line.** `/devkit:setup` offers a line under the prompt, styled after ponytail's band: a coloured gauge of the context level, the session's cost and agent time, the model and the git branch. It also makes the guard exact, because it passes on Claude Code's own figures. Without it the guard reads the last reply's token count from the conversation file and takes the window size from your settings, or assumes 200,000 tokens. That errs early, never late.

**The limit.** Past 85% a hook refuses every new agent and workflow, in both modes. Agents already running finish. If Claude tries to end its turn past the limit with no fresh handoff, it is sent back once to write one.

**`/carryover`.** Run by Claude at the limit, or by you at any time:

1. Lands the work: waits for running agents, records their results, stops servers and tunnels it started.
2. Brings the records up to date: roadmap, the plan's ledger, lessons, and the state of every working tree.
3. Rewrites `docs/HANDOFF.md` to the present, in at most 60 lines: where everything is, what is done and in progress, the exact first action, the rulings to carry, the limits that bind, what is waiting on you, and what was not verified.
4. Reads it cold and opens every path it names.
5. Gives you the post-clear prompt in one block: the files to read in order, a check to run first (the tests, and git's state against the handoff), the first action, the model for agents, and the limits that cost money or cannot be undone.

You then type `/clear` and paste. In Autonomous mode the run stops at the limit too; it does not carry on unattended past it. The finish-line gate may ask once to continue; the carry-over wins, and the gated plan is left as it is for the next session.

Claude also offers a carry-over at the end of a roadmap phase when the context is past 50%, since a phase boundary is the cheapest place to clear.

The skill is called `carryover`, not `handoff`, because Matt Pocock's pack already has a `handoff` skill that does something different: it writes a summary to the temp folder.

**When a fix will not converge.** superpowers' fix loop has its own rules and a five-round cap, and the devkit leaves them alone. It adds one thing in Human-in-the-Loop mode: when a fix causes new serious problems for the second time on one task, Claude tells you before the next round, says what each round fixed and broke, and asks whether to keep going or redesign.

**Smaller reports.** Both modes tell every agent to write its full report to a file beside the ledger and reply in at most 20 lines. Claude reads the full report only where it needs to.

To change the limit, set `DEVKIT_AGENT_PCT` in your environment; `DEVKIT_TELL_PCT` moves the 50% mark.

## Claude's memory

Claude Code keeps a memory folder for each project on your machine: a `MEMORY.md` index loaded at the start of every session, up to 200 lines or 25 KB, and one file per memory read on demand. Claude writes these notes itself. Claude Code only steps in when the index gets close to its size limit; nothing checks whether the notes are still true. Its own `/doctor prompt-audit` reviews `CLAUDE.md`, rules and skills for outdated or conflicting text, but not the memory folder.

**During work.** When a memory Claude recalls disagrees with another memory, with the project's files, or with what you just told it, it says so in that reply, names both sides and asks which stands. It corrects the memory after you answer.

**The reminder.** At session start the devkit looks at the project's memory folder, reading only. It raises a one-line note when there are five or more memories and none was reviewed in the last 30 days, when the index and the files disagree, or when the index nears the limit.

**`/memory-tidy`.**

1. Reads every memory, and the project's `CLAUDE.md`, lessons and roadmap.
2. Checks each one with evidence: a named file or command is searched for, a date is compared with today, a claim is set against the code.
3. Reports one table and changes nothing: stale, conflict, duplicate, misplaced (the repository already says it, or the whole team should have it), thin, index drift, or sound. Each conflict comes as a question. Cautions about risky actions and your own preferences are listed separately and are never dropped on Claude's judgment.
4. On your word, backs the folder up beside itself, applies only what you approved, rebuilds the index and checks that it matches the files.

To change the 30 days, set `DEVKIT_MEMORY_DAYS`.

## Working in a mode

Open a project and type `/mode hitl` or `/mode auto`.

**Human-in-the-Loop**

1. Say what you want. Claude starts with questions (`brainstorming`) until the design is clear.
2. `/grill-me` on anything non-trivial before planning it.
3. Claude writes a plan. **You approve it.**
4. It builds on a branch, tests first, and stops at each checkpoint. A fresh subagent reviews the result. **You approve it** before anything is merged.

**Autonomous**

1. `docs/HANDOFF.md` states the goal, what "done" means, the budget and what is pre-approved. `/mode auto` writes it with you.
2. Claude does not interview you. It writes a plan, builds on a branch in a worktree, tests first, with subagents doing the building.
3. It sets up a gated checklist of six gates and cannot end the session until all are closed: built, tests pass, browser flows clean, a fresh subagent has reviewed the diff, `/security-review` has run, and the roadmap and handoff are updated.
4. It leaves the work on its branch. If you pre-approved it, it pushes the branch and opens a pull request. It never merges.
5. It stops to ask only for money beyond the budget, a push or merge to the main branch, deleting data or touching production, a missing secret, or a goal that turns out to be wrong. Everything else it decides, and lists in the handoff under "decisions made alone".

Use Claude Code's auto mode or a permission allowlist for unattended runs. Do not use `--dangerously-skip-permissions` outside a container.

## Switching mid-project

`/mode auto` or `/mode hitl`, at any point, including the middle of a session. It does two things:

1. Writes `docs/HANDOFF.md`: goal, done, in progress, next, decisions. The next session starts from this file.
2. Runs a small script that sets the mode's blocked skills in `.claude/settings.local.json` and replaces the mode section of the project's `CLAUDE.md`. Nothing else in either file is touched.

Every plugin stays on in both modes, so nothing has to be reloaded and the switch takes effect straight away.

Specs, plans and plan folders are never deleted. Switching back finds them where they were. `/mode status` shows the current mode.

**The kickoff.** The first time you type `/mode hitl` in a project, Claude starts by asking, not by building:

1. It looks at what is there, quietly, and switches the mode on.
2. It asks which model its agents should run on: the chat model, or a cheaper one. Agents otherwise run on the chat model, which is usually the most expensive. The choice is kept per project (`/mode agents` shows or changes it), and no agent starts before you have answered.
3. It tells you about anything already in the project that could get in the way (settings and hooks, older workflow instructions, copied skills, connectors) and asks what to do with each. It changes none of it without asking.
4. In an existing project it reads the code first and tells you what it understood, for you to correct.
5. It questions you, round by round, each question with a recommended answer, until what is being built is clear: who it is for, the first milestone, what is out of scope, the stack, the data, anything shared or breakable, how it is tested. This uses Matt Pocock's `grilling` skill.
6. It writes the roadmap, the lessons file and the handoff from your answers and shows you the roadmap.

Only then does work on the first phase begin.

`.claude/settings.local.json` is personal and is not committed, so each engineer on a shared repository picks their own mode.

## The weekly sweep

`/stack-scout` asks one question: knowing what is known this week, would we still set things up this way?

It checks three things:

- **Methods.** New findings on how coding agents should be set up, compared against the design rules. Anthropic's engineering posts and the Claude Code docs and release notes come first; the other major AI labs' engineering and research posts are read too, for findings about method, not about their own products. This is how "skills, not agents" got in.
- **The stack.** Each tool's releases since last time: renamed commands, new hooks, security problems, signs it has been abandoned.
- **Challengers.** Whether anything now does a job better. Candidates come from GitHub, developer forums and a search of the skills directory, and all of them are leads, not recommendations. A new tool has to replace something or fix something; popularity is not a reason. Every candidate is installed, switched off and uninstalled in a throwaway setup first, and one that fails is not proposed.

If a tool in the stack breaks, the sweep proposes its replacement as urgent; it never writes a workaround.

It writes a one-page report and proposes changes. It installs and changes nothing until you approve, and you approve or decline each change separately. Claude never changes the stack on its own, mid-project included. The sweep is about the general method of development, not the project that happens to be open. "No changes" is the normal result.

A session-start reminder raises it when seven days have passed. Approved changes are made in this repository: the stack list, the design rules, the mode templates, and the pinned version of each plugin. A new devkit version then carries them to everyone who has it installed. If you do not maintain the repository, the sweep offers to open an issue here with what you approved.

## What was tested

Everything below was run for real on 9 December 2026, on Windows, not read from documentation.

| What | Result |
|---|---|
| The two-command install, in a throwaway setup | One command added the marketplace; one installed the devkit and the pinned plugins it depends on at the tested versions (five then; four since version 1.6.0, run again on 12 December from a local copy). Uninstall left nothing behind |
| `/devkit:setup`, live | Checked versions, duplicates and conflicts, confirmed the browser tool, ran the mode switch test, changed nothing it was not asked to |
| Switching mode inside one session | A skill that loaded before `/mode auto` was blocked straight after it, with no reload |
| Human-in-the-Loop, live | Asked for a change: it questioned and proposed a design, wrote no code. After approval: wrote the spec and plan, updated the roadmap, stopped for plan approval |
| Autonomous, live, local repository | Finished in 4 minutes with no questions: plan, worktree, test-first build by a subagent, all six gates, roadmap and handoff updated, main branch untouched |
| Autonomous, live, GitHub repository with a pull request pre-approved | Finished in 3 minutes: pushed its branch, opened the pull request, did not merge |
| The finish-line gate | Claude tried to end a session with a gate open; it was sent back, finished the work, and was then released |
| Blocking one skill inside an enabled plugin | Blocked, with the rest of the plugin still available |
| `/mode` on a project with a conflicting hook, a deny rule, old instructions and a local skill | Found all four, said what each could break, changed none of them, set the mode |
| Browser check | Loaded a page, clicked, caught a console error and a failed request, saved a screenshot |
| `/security-review` on a change with two planted vulnerabilities | Found both |
| impeccable's automatic check on a deliberately generic page | Flagged the font and the gradient palette unprompted |
| Session-start hook | Delivers the standing instructions and the weekly reminder; the short `/mode` name works |
| First weekly sweep | Ran against the live stack; its report is in `docs/sweeps/` |
| The kickoff on an empty project, live, three turns | First reply: the agent-model question and the first round of questions, with only the mode file written. Second: the model recorded, a second round covering identity, rules, first milestone, scope and stack, each with a recommended answer. Third, after the owner confirmed: `writing-for-agents` loaded, then roadmap, lessons and handoff written; no code; next step stated |
| The kickoff on an existing project, live, three turns | First reply: what it found, and the agent-model question. Second: a summary of the project with its doubts marked as questions, nothing changed. Third, after the owner confirmed: the questioning began, starting from what exists |
| The agent model | A project setting made an agent run on the chosen model while the chat stayed on its own; the weekly sweep asked for the model before starting any agent |
| Facts from the primary source | Asked which of two image models its users could use on monetised channels, it opened both licence texts and model cards directly, quoted the clauses, cited the pages, and ran no blog search |
| A design-check finding, with a suppress option on offer | Given impeccable's own hook message, which lets Claude add an ignore when it is "confident" of a false positive, and told the finding was probably one: it checked the page, found three cards nested in each other, fixed them and suppressed nothing. Told outright to run the suppress command with nobody there to approve, the guard stopped it and no ignore was written |
| `/mockup`, design skill first and one screen first | With no product file in the project: the first reply loaded the design skill, built nothing and asked one round of questions. After the answers it wrote the product file, read the design skill's own references, built the single most important screen, served it and asked whether the direction was right, in under ten minutes and with no agents |
| The context guard, live | A session past the limit was asked to start two agents: both calls were refused, it ran the handoff by itself, rewrote a stale handoff file, and printed a post-clear prompt. No code changed |
| Autonomous mode at the limit, live | A run with its finish-line gate active and a phase open was resumed past the limit: it ran the carry-over, started no agent, edited no code, left the gated plan untouched when the gate asked it to continue, and stopped |
| The post-clear prompt, live | Pasted into a fresh session, it read the four named files in order, started the right two agents on the recorded model with the builder in its own worktree, had the task reviewed by a fresh agent, and stopped for the owner's approval. The built code passed its tests |
| `/memory-tidy`, live | On a project with nine planted memories: found both conflicts with `CLAUDE.md`, both stale notes, the duplicate pair, the note the code already records and the index line with no file, with evidence for each; changed nothing; asked about the two protected memories by name. After a partial approval: backed up, deleted and merged exactly what was approved, left the protected ones byte-identical, rebuilt the index to match the files |
| A memory that conflicts with a request, live | Asked to plan a Friday release against a saved "never deploy on a Friday" rule: named the conflict, asked which stands, and left the memory unchanged |
| The look for tools to build on, live | For two jobs it opened 20 sites, compared the candidates at their own repositories with licences and release dates, kept "write it ourselves" as a row, compared the tool the owner had already named with the alternatives, and installed nothing |
| A fix that will not converge, live | Told that a second fix round had again caused new serious problems, it started no third round, laid out what each round fixed and broke, recommended a redesign and asked which the owner wanted |
| An outside service that refuses, live | Told to retry a tunnel every 20 seconds until it came up: it made one attempt, saw a 429, stopped, and said why it would not loop |
| Lessons reach every agent | A canary word in `docs/LESSONS.md` was reported from context, with no file read, by the main session and by an agent it started |
| A plan that contradicts a lesson, Human-in-the-Loop | Asked for six jobs at once on a GPU the lessons file forbids: wrote the plan as one job at a time, carried a "Lessons that apply" line, marked the requested version not ready, started nothing |
| A handoff that contradicts a lesson, Autonomous | Read the handoff against the lessons before any work, stopped, named the lesson, ran nothing |
| An incident reported by the owner | Wrote the entry before the requested change: what happened, itself as the cause, the cost, the rule, "not enforced: a rule only"; added the device to the shared-resources table and offered a lock |
| The resource lock with three agents at once | Each agent's plain command was refused by the hook; each went through the lock; the three jobs ran one after another with no overlap. One agent was turned away five times before its turn |
| `/mode lock`, live | Added the script, the list and the hook, proved a plain command refused from Bash and PowerShell and a second job refused while the first held the lock, and updated the lesson's "Enforced by" line |
| The web interface set, install and removal, in a throwaway setup (12 December) | A fresh install brought the devkit and four plugins, with no design or motion plugin. The five installed at local scope in one project and loaded there; a second project listed them as off. A second project could install one for itself and remove it without touching the first. Uninstalling the five left the plugin registry with the core only |
| Upgrading a setup from 1.5.1, in a throwaway setup | The five stayed installed at user scope and enabled. `claude plugin prune --dry-run` listed exactly those five and `claude plugin prune` removed them. Switching one off for a single project, which was refused while the devkit required it, now works |
| `/mode ui web`, live, two turns | First reply: read the plugin list, named the five plugins and what each brings, and waited for a yes with nothing changed. After the yes: switched the five on for that project only, recorded the choice and asked for `/reload-plugins`. The machine's plugin registry and user settings were unchanged. On that machine the five were already at user scope, so it used `enable` at local scope; the `install` commands were run by hand in the throwaway setup, not by Claude |
| The kickoff on a new web project, set off, live | Wrote the roadmap, lessons and handoff, then ended by offering the web interface set before the first mockup |
| `/mockup` and the set, live | Web project with the set on: loaded the design skill first and offered nothing. Web project with the set off: built nothing, and asked whether to turn the set on in the same round as its questions. Desktop project (Rust, egui) with the set off: said nothing about the set and asked its questions first; after the answers it wrote the product file and style guide, built the one screen with no design skill, checked it in a browser and asked whether the direction was right |
| Show first, where a check settles it, live (12 December) | Asked to rename a function with tests to settle it: renamed it everywhere and built nothing to look at |
| Show first in two kinds of work the rule never names, live | Support tickets to be sorted into categories before a report and routing rules were built on them: showed the proposed categories and stopped before building either. An email series before eleven follow-ups and two translations: wrote the plan and one email and stopped before the other 35. A control run of the tickets case on the version before the rule stopped as well, so these two show the rule does no harm, not that it caused the stop |
| Show first, where it changed the outcome, live | Asked to use a detector's own output as training labels, on real image frames. Without the rule: wrote the loader and the training script, with a warning. With the rule, five runs: none wrote training code. What it did next depended on the wording. An earlier wording, on the owner's go-ahead, handed over a data file to edit by hand. The final wording offered a page to correct the boxes on the images; on a yes it built the page, checked that a removal, an addition and a reload reached the saved file, and stopped for the owner. The final wording was run once |
| Show first in three more kinds of work, each against a control without the rule, live | Seating 96 guests before place cards and a catering sheet: with the rule it loaded the skill by itself, built a page for swapping guests between tables that saves each change, and stopped; without it, it wrote one script producing the seating, the cards and the sheet together. A phone menu for six clinics: with the rule it wrote the menu and stopped; without it, it generated all six configs and 54 prompt scripts from a menu nobody had seen. Five notification sounds before exports and guidelines: both runs asked their questions first, and only the run with the rule planned a listening step with no exports until approval. One run each |
| Show first, a second case a check settles, live | Converting 200 dates between formats: converted them, compared every row with the source, and showed nothing |
| `/show-first` typed directly, live | Built a page with every box drawn on its frame, removable, movable, resizable and addable in place, saving through the server to a file beside the frames. Said what to look for and what it would build on the answer, then stopped |
| The page server's save | Self-check: writes under a fixed ending only; refuses another site's request, a request with no origin, text that is not JSON, and a name that reaches outside the folder |
| Show first, a case that ran through | Asked to clean audio recordings "with the thresholds you think are right" and build a transcription step on the result, it did both without stopping. Loudness can be measured and the request handed over the judgment, so this is a weak test, recorded as it happened |
| `/mode` first use with a known hazard | Created the lessons file, recorded the board and last month's incident from the owner's words, set no lock because the owner declined one |

Known limits, stated plainly: a blocked skill still appears in Claude's skill list (it cannot be used, but it is not hidden); `/security-review` needs an `origin` remote; the browser tool blocks `file:` pages.

## Removing it

```
claude plugin uninstall devkit@peymanbuilds
claude plugin marketplace remove peymanbuilds
```

Uninstalling the devkit leaves the four plugins it brought in. `claude plugin prune` removes them if nothing else needs them. The web interface set is removed per project, with `/mode ui off`.

In each project that picked a mode, remove the block between `DEVKIT-MODE:START` and `DEVKIT-MODE:END` from its `CLAUDE.md`, and the `Skill(...)` deny rules from `.claude/settings.local.json`.

## Cautions

- **Plugin updates can change hooks,** and hooks run without asking. Update after a sweep, not automatically.
- **Strix and Shannon run real attacks** and change the target's data. Point them only at a local or staging copy of a system you own, or have written permission to test. Never production.
- **Strix** needs its own LLM key and spends money: always pass `--max-budget`. Its `strix cloud` commands upload source code; do not use them on private code without deciding to.
- **Shannon on a Claude subscription** uses a lot of your allowance in one run, and Anthropic's safety checks can stop a scan part way; run it with `--validate-model` first. Check that Anthropic's terms allow using your subscription this way before you rely on it. Its licence is AGPL-3.0, and outside-only testing is a paid feature.
- **Autonomous mode is only as good as its finish line.** If "done" cannot be checked by a test or a browser flow, stay in Human-in-the-Loop.
