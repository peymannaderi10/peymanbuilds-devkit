---
name: mode
description: Switch this project between the devkit's Human-in-the-Loop and Autonomous modes, or show the current one. Use when the user types /mode, or asks to switch to autonomous, hands-off, human-in-the-loop or interactive working on a project.
argument-hint: hitl | auto | status | lock | ui
---

# /mode

Argument: `$ARGUMENTS` (`hitl`, `auto`, `status`, `lock` or `ui`). With no argument, show the status and ask which mode.

Both modes run on the same plugins: superpowers and its supporting skills are on in both. What changes is the rules in the project's `CLAUDE.md`, and who is at the gates: the owner in Human-in-the-Loop; in Autonomous, a gated planning-with-files plan that sends Claude back to work if it tries to end the session with a gate open. A few skills are blocked: ones that duplicate the engine, and in Autonomous the one that would stop to interview the owner. The script below switches them. Your job is the part a script cannot do: carrying the work across.

## status

Run `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" status` and report the result. Then say where the project stands, from `docs/ROADMAP.md`: the current milestone, the phase in progress, and the next step. If there is no roadmap, say so. If `docs/LESSONS.md` lists shared resources, add their limits and, where a lock is set up, the output of `node .claude/hooks/resource-lock.mjs status`.

## Switching

1. **Write the handoff first.** Create or update `docs/HANDOFF.md`, at most 60 lines:
   - the goal, and what "done" means in terms someone can check
   - what is finished, what is in progress, what comes next
   - decisions made and why, one line each
   - where the work's state is (`docs/ROADMAP.md`; the spec and plan under `docs/superpowers/`; the planning-with-files plan folder if coming from autonomous)
   - going to `auto` only: the budget and what the owner pre-approves (for example a pull request, or a Strix scan up to $5)

   The next session starts from this file.

2. **Check the preconditions.**
   - To `auto`: the project is a git repository with no uncommitted changes, the tests run, "done" is written down, and the handoff breaks no lesson or limit in `docs/LESSONS.md`. Unattended work is where a forgotten lesson costs most, so read the two files side by side. If one is missing, say which and stop. Autonomous work without a checkable finish line does not end well.
   - To `hitl`: archive the gated planning-with-files plan (its `set-active-plan.sh --archive <slug>`). This matters: planning-with-files stays on in both modes, and a gated plan left active would stop the owner's approval pauses.

3. **Run the switch:** `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" <hitl|auto>`

4. **Carry on in the new mode.** The change is live straight away; no restart is needed. Read `docs/HANDOFF.md` and the mode section of `CLAUDE.md`, and continue from there.

## First use in a project

The same steps apply. If `docs/HANDOFF.md` has nothing to record yet, write only the goal and what "done" means.

The first time a project picks a mode, go through this list before running the switch.

**Rule for this list: never change, move or delete anything that is already in the project without asking.** For each thing you find that could get in the way, tell the user three things: what you found, what could go wrong if it stays, and what you would do about it. Then ask whether they want to keep it as it is, change it, or remove it, and do only what they choose. If they keep something that conflicts, say once more, in one line, what to expect, and carry on.

1. **Git.** If the folder is not a git repository, say so and offer to run `git init`. Both engines commit as they go. Without git there is no safe way back from a bad change.
2. **Existing Claude settings.** Read `.claude/settings.json` and `.claude/settings.local.json` if they exist. Report and ask about:
   - *Hooks.* They run on every turn, without asking. A hook that formats, builds, tests or blocks writes can slow every step, fail the engine's own commits, or stop Autonomous mode half way.
   - *Plugins switched on or off.* Another planning or workflow plugin left on means two sets of instructions at once. One of the devkit's own plugins switched off here (superpowers, mattpocock-skills, planning-with-files, ponytail, impeccable) means the mode will not work as described.
   - *Permission rules.* A deny rule can block commands the engine needs (git, tests, the browser check). A very broad allow rule removes a safety check during unattended work.
   - *Status line, environment variables, model pins.* They can hide ponytail's strip or force a different model than the user expects.
   - *Whether `settings.local.json` is committed.* `/mode` writes each person's mode into it. If it is tracked by git, one person's mode switch changes everyone's. Offer to add it to `.gitignore`; do not add it unasked.
3. **Old instructions.** If `CLAUDE.md`, `AGENTS.md` or files under `.claude/rules/` describe another way of running work (their own orchestrator, phases, agents, hooks or planning files), quote the lines. What can go wrong: Claude gets two sets of rules and follows parts of each, or the old file claims priority and the mode is ignored. Ask which wins. Rules about the code itself (style, architecture, data handling) are not a conflict; leave them alone.
4. **Copies in the repository.** List any skills, agents, commands or hooks under `.claude/`, `.agents/` or similar. The `playwright-cli` skill does not count; the devkit's setup puts it there. What can go wrong: a local copy shadows the global one, so the project runs an old or different version, and a second planning or review skill competes with the engine. Ask whether to keep, or move them out of the repository.
5. **Connectors.** If `.mcp.json` or the project settings load MCP servers, list them. They are usually fine. Mention any that point at production data, because Autonomous mode works without asking.
6. **User interface.** If the project is mainly a marketing or company website, say in one line that `/mode ui` can switch its design skill to taste-skill, and leave the choice to the owner. If the project has a UI and there is no `PRODUCT.md`, offer `/impeccable init` (skip this when the owner chose taste-skill alone). It asks a few questions about who the product is for, and every later design command uses the answers. Skip this for projects with no UI.
7. **Roadmap.** If `docs/ROADMAP.md` does not exist, create it from `${CLAUDE_PLUGIN_ROOT}/devkit/templates/ROADMAP.md`. For a new project, fill in the goal with the user and leave the milestones for the first planning conversation. For an existing project, first suggest the built-in `/init` if there is no `CLAUDE.md` describing the codebase, then draft the milestones from what is already built and what the user says is next, and ask them to correct it. If a roadmap or plan already exists in another form, do not replace it: ask whether to adopt it as is or move it into this shape.
8. **The project's own stack.** Look at what the project is built in. If it is something the installed skills do not cover (a desktop UI toolkit, a mobile framework, a game engine, an unusual language), say so in one line and mention `/stack-scout project`. Do not run it unasked: it asks the owner what they already have in mind before it researches anything. If no stack has been chosen yet, say that `/stack-scout project` will help choose one.
9. **Lessons and shared resources.** If `docs/LESSONS.md` does not exist, create it from `${CLAUDE_PLUGIN_ROOT}/devkit/templates/LESSONS.md` and remove the placeholder rows. Ask one question: does this project use anything that breaks, costs money, or is shared with other people or jobs (a GPU machine, a device on the desk, a production database, a paid API)? Write each answer into the shared-resources table with its limit. If the owner already knows of things that went wrong, write those in as lessons now. For each resource that takes one job at a time, offer a lock (see **lock** below). If an older lessons or gotchas file exists, or the same knowledge sits in Claude's memory for this project, do not replace it: ask whether to move it into this file.
10. **Tests.** Find the command that runs the tests and write it into `docs/HANDOFF.md`. If there are no tests, say so plainly: Autonomous mode should not be used until there are.
11. **Say what to type next.** After the switch, end with the exact next step:
   - `hitl`: "Tell me what you want to build or change." Then start with `brainstorming`. If a plan already exists under `docs/superpowers/plans/`, say which one and ask whether to continue it.
   - `auto`: nothing to type. Confirm the goal and what "done" means from `docs/HANDOFF.md`, then start.

## lock

`/mode lock` sets up, or shows, a lock on a shared resource, so that a rule in `docs/LESSONS.md` is enforced and not only written down. Use it when the owner asks, on first use for a resource that takes one job at a time, and after any incident on a shared resource. It adds a hook to the project, so the owner approves it first: say what it will add, then do it.

1. Agree the resource's name (letters, digits, `-`) and which commands use it. Write the commands as one regular expression that matches the heavy commands only (for example `train\.py|vllm serve`), not the read-only checks that are safe to run at any time (for example `nvidia-smi`).
2. Copy `${CLAUDE_PLUGIN_ROOT}/devkit/lessons/resource-lock.mjs` to `.claude/hooks/resource-lock.mjs`. It lives in the repository so that it also works for people without the devkit.
3. Add the resource to `.claude/resource-locks.json`, a list: `[{ "name": "gpu", "match": "train\\.py|vllm serve", "why": "docs/LESSONS.md, <lesson>" }]`.
4. Add the hook to `.claude/settings.json`, keeping whatever is already there: under `hooks.PreToolUse`, `{ "matcher": "Bash|PowerShell", "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/resource-lock.mjs\" check" }] }`. Add `.claude/locks/` to `.gitignore`.
5. Prove it in this session: run one guarded command plainly and show that it is refused, then run a harmless command through `node .claude/hooks/resource-lock.mjs run <name> -- "<command>"` and show that it runs. If the plain command is not refused, say so; the hook loads at the next session start if it was added mid-session.
6. Write `a lock in .claude/resource-locks.json` in the resource's **How it is enforced** cell, and in the lesson's **Enforced by** line.

Tell the owner what the lock does not do: it sees only commands Claude runs in this project. It does not stop another person, another tenant, a job started outside Claude, or a guarded command hidden inside a script.

## ui

`/mode ui <impeccable | taste | both>` chooses the design skill for this project. With no choice given, say which is on (`claude plugin list --json`) and explain the difference:

- **impeccable** (the default, on everywhere): any interface, including app screens, dashboards and components. It critiques, audits and polishes existing UI, and flags generic-looking work as files are edited.
- **taste-skill** (optional, off until chosen): builds marketing and company websites, one page kind at a time, from its own kit of layouts, photographs and effects, and checks the result in a real browser with its own finish gate. It does not cover app screens.
- **both:** taste-skill builds the marketing pages; impeccable critiques them and handles everything else.

Turning taste-skill on adds a plugin to this project, so the owner approves it first. Tell them, before installing: it needs Node 22 or newer and Chrome, Edge or Chromium; it is about 40 MB; while it is in use it holds the session open until its own checks pass (a finish gate of up to ten minutes); its browser checks load whatever the page references from the network; and the pinned version, 2.5.1, has an open report about its local preview servers (their issue 202), fixed upstream but not yet released.

Run these from the project folder. impeccable is part of the core and stays installed in every case; choosing `taste` blocks its skill and turns its automatic check off for this project only.

| Choice | Commands |
|---|---|
| `taste` | `claude plugin install taste-skill@peymanbuilds --scope local` then `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" ui taste` |
| `both` | `claude plugin install taste-skill@peymanbuilds --scope local` then `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" ui both` |
| `impeccable` | `claude plugin uninstall taste-skill@peymanbuilds --scope local` then `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" ui impeccable` |

The script writes two things and nothing else: a `Skill(impeccable:impeccable)` deny rule in `.claude/settings.local.json`, and `hook.enabled` in `.impeccable/config.json`. Do not try `claude plugin disable impeccable`: the devkit requires it, and the command is refused.

Then ask the owner to type `/reload-plugins`, which loads taste-skill without a restart; you cannot run it for them. Confirm afterwards with `claude plugin list --json`, and say which design skill is on. Never install taste-skill at user scope: it would then compete with impeccable in every project.

## Do not

- Do not edit the `Skill(...)` deny rules in `.claude/settings.local.json`, or the mode block in `CLAUDE.md`, by hand. The script owns them.
- Do not delete or move specs, plans or plan folders. Switching back must find them intact.
- Do not remove or shorten an entry in `docs/LESSONS.md`, or loosen a lock, without the owner saying so.
