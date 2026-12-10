---
name: mode
description: Switch this project between the devkit's Human-in-the-Loop and Autonomous modes, or show the current one. Use when the user types /mode, or asks to switch to autonomous, hands-off, human-in-the-loop or interactive working on a project.
argument-hint: hitl | auto | status
---

# /mode

Argument: `$ARGUMENTS` (`hitl`, `auto` or `status`). With no argument, show the status and ask which mode.

Both modes run on the same plugins: superpowers and its supporting skills are on in both. What changes is the rules in the project's `CLAUDE.md`, and who is at the gates: the owner in Human-in-the-Loop; in Autonomous, a gated planning-with-files plan that sends Claude back to work if it tries to end the session with a gate open. A few skills are blocked: ones that duplicate the engine, and in Autonomous the one that would stop to interview the owner. The script below switches them. Your job is the part a script cannot do: carrying the work across.

## status

Run `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" status` and report the result. Then say where the project stands, from `docs/ROADMAP.md`: the current milestone, the phase in progress, and the next step. If there is no roadmap, say so.

## Switching

1. **Write the handoff first.** Create or update `docs/HANDOFF.md`, at most 60 lines:
   - the goal, and what "done" means in terms someone can check
   - what is finished, what is in progress, what comes next
   - decisions made and why, one line each
   - where the work's state is (`docs/ROADMAP.md`; the spec and plan under `docs/superpowers/`; the planning-with-files plan folder if coming from autonomous)
   - going to `auto` only: the budget and what the owner pre-approves (for example a pull request, or a Strix scan up to $5)

   The next session starts from this file.

2. **Check the preconditions.**
   - To `auto`: the project is a git repository with no uncommitted changes, the tests run, and "done" is written down. If one is missing, say which and stop. Autonomous work without a checkable finish line does not end well.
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
6. **User interface.** If the project has one and there is no `PRODUCT.md`, offer `/impeccable init`. It asks a few questions about who the product is for, and every later design command uses the answers. Skip this for projects with no UI.
7. **Roadmap.** If `docs/ROADMAP.md` does not exist, create it from `${CLAUDE_PLUGIN_ROOT}/devkit/templates/ROADMAP.md`. For a new project, fill in the goal with the user and leave the milestones for the first planning conversation. For an existing project, first suggest the built-in `/init` if there is no `CLAUDE.md` describing the codebase, then draft the milestones from what is already built and what the user says is next, and ask them to correct it. If a roadmap or plan already exists in another form, do not replace it: ask whether to adopt it as is or move it into this shape.
8. **The project's own stack.** Look at what the project is built in. If it is something the installed skills do not cover (a desktop UI toolkit, a mobile framework, a game engine, an unusual language), say so in one line and mention `/stack-scout project`. Do not run it unasked: it asks the owner what they already have in mind before it researches anything. If no stack has been chosen yet, say that `/stack-scout project` will help choose one.
9. **Tests.** Find the command that runs the tests and write it into `docs/HANDOFF.md`. If there are no tests, say so plainly: Autonomous mode should not be used until there are.
10. **Say what to type next.** After the switch, end with the exact next step:
   - `hitl`: "Tell me what you want to build or change." Then start with `brainstorming`. If a plan already exists under `docs/superpowers/plans/`, say which one and ask whether to continue it.
   - `auto`: nothing to type. Confirm the goal and what "done" means from `docs/HANDOFF.md`, then start.

## Do not

- Do not edit the `Skill(...)` deny rules in `.claude/settings.local.json`, or the mode block in `CLAUDE.md`, by hand. The script owns them.
- Do not delete or move specs, plans or plan folders. Switching back must find them intact.
