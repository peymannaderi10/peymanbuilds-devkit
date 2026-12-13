---
name: mode
description: Start a project with the devkit, switch it between Human-in-the-Loop and Autonomous modes, or show where it stands. Use when the user types /mode, wants to start building in a project that has no mode yet, or asks to switch to autonomous, hands-off, human-in-the-loop or interactive working.
argument-hint: hitl | auto | status | agents | lock
---

# /mode

Argument: `$ARGUMENTS`. With no argument, show the status and ask which mode.

| Argument | Do this |
|---|---|
| `hitl` or `auto`, and the project has not had its kickoff: `CLAUDE.md` has no `DEVKIT-MODE` block, or `docs/ROADMAP.md` is missing or its **Goal** line is still the template's placeholder | This is the project's first use. Read `${CLAUDE_SKILL_DIR}/KICKOFF.md` and follow it; it starts by asking the owner what they are building. |
| `hitl` or `auto`, the kickoff is done, and it is the mode the project is already in | A **refresh**. Run `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" <mode>`: it rewrites the mode block in `CLAUDE.md` from the current template and resets the blocked skills. It changes nothing else, and no handoff is written. Then tell the owner in a line or two what the new rules add or drop |
| `hitl` or `auto`, the kickoff is done, and it is the other mode | **Switching**, below |
| `status` | **status**, below |
| `agents` | **agents**, below |
| `lock` | Read `${CLAUDE_SKILL_DIR}/LOCK.md` and follow it |
| `ui` | This command is gone. A project's design, motion and other skills are found and installed by `/devkit:stack-scout project`; run that |

The files this skill points to use three short names. They are filled in here:

- `<switch script>` is `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs"`
- `<templates>` is `${CLAUDE_PLUGIN_ROOT}/devkit/templates`
- `<lock script>` is `${CLAUDE_PLUGIN_ROOT}/devkit/lessons/resource-lock.mjs`

Both modes run on the same plugins. Skills for a project's own work are not part of a mode: `/devkit:stack-scout project` finds and installs those per project. What changes is the rules in the project's `CLAUDE.md`, and who is at the gates: the owner in Human-in-the-Loop; in Autonomous, a gated planning-with-files plan that sends Claude back to work if it tries to end the session with a gate open. A few skills are blocked: ones that duplicate the engine, and in Autonomous the one that would stop to interview the owner. The script switches them. Your job is the part a script cannot do: carrying the work across.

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

## agents

Which model the agents you start run on. Without a choice they run on the chat model, which is usually the most expensive one.

- `/mode agents` with no value: run `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" agents` and report the current choice.
- To set it, ask the owner, giving the four choices and what each costs them: `same` (the chat model: strongest, dearest), `opus`, `sonnet` (a good default for reading, searching and routine building), `haiku` (cheapest; fine for lookups). Recommend one for this project's work and say why. Then run `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" agents <choice>`.
- The script writes `CLAUDE_CODE_SUBAGENT_MODEL` into this project's `.claude/settings.local.json`. Claude Code reads it when a session starts, so **for the rest of this session pass the chosen model as `model` on every agent you start.** From the next session it applies by itself to every agent that has no model of its own.
- The owner can name a different model for one task at any time; pass that as `model` for that agent.
- **How many at once.** `node "${CLAUDE_SKILL_DIR}/switch-mode.mjs" agents limit` shows the soft limit on agents running at the same time, and `agents limit <n>` sets it; 3 applies when none is set. Ask for it together with the model. It limits heavy agents (ones that build, run tests or open a browser); light ones that only read and search may go over it. Separately, the devkit refuses a new agent while the machine has under 2 GB of memory free (`DEVKIT_MIN_FREE_MB` changes that floor).

## Do not

- Do not edit the `Skill(...)` deny rules in `.claude/settings.local.json`, or the mode block in `CLAUDE.md`, by hand. The script owns them.
- Do not delete or move specs, plans or plan folders. Switching back must find them intact.
- Do not remove or shorten an entry in `docs/LESSONS.md`, or loosen a lock, without the owner saying so.
