# Design principles

These decide what goes into the stack. Each one names its source so it can be re-checked.

## How this setup changes

This file and `stack.json` describe the general method of development on this machine: which engines, tools and rules every project uses. They are not about any one project.

- The setup is strict. Projects use what is in the stack and nothing else.
- Only the weekly sweep (`/stack-scout`) proposes changes: a better tool that replaces one in the stack, a tool to drop, a new rule, a rule to retire.
- The owner sees every proposal and approves or declines each one separately. Each proposal says what changes, why, the evidence, the risk and how to undo it.
- Claude never installs, removes, updates or swaps a tool in the stack, and never adds a global skill, plugin, hook or connector, on its own initiative. That includes the middle of a project when some tool looks handy: it proposes, and carries on with what is installed.
- Every decision, including the ones declined, is written to `SCOUT-LOG.md`.

## The rules

1. **Skills, not specialised agents.** One general agent that loads a skill (a folder of instructions, scripts and references) when the task calls for it does better than a cast of purpose-built agents. So: package know-how as a skill folder. For one piece of know-how, write a skill with superpowers' `writing-skills`, which tests the skill before it is used. For a job with several steps or several "roles", build a folder of stages from the `PROCESS.md` template in the devkit, not a set of agents. Do not add persona frameworks or agent swarms unless the work really is many independent jobs in parallel.
   Source: Anthropic, "Don't Build Agents, Build Skills Instead" (Barry Zhang and Mahesh Murag, AI Engineer Code Summit, 2025); the engineering post "Equipping agents for the real world with Agent Skills"; and "Unhobbling agent harnesses" (Lance Martin, 8 December 2026): "a single agent using skills to manage its context often outperformed a pre-defined team of specialist sub-agents".

2. **Load detail only when it is needed.** Keep `CLAUDE.md` short (the Claude Code docs say under about 200 lines). Put detail in skills and in subfolder instruction files, which load on demand.
   Source: Claude Code memory docs; same Agent Skills post.

3. **One orchestrator per project at a time.** Two planning engines in one session give two sets of hooks, two state stores and two opinions about what to do next. Switch between them; never run both.
   Source: our own review, December 2026.

4. **State lives on disk.** Plans, progress and decisions go in files, so a `/clear`, a compaction or a crash loses nothing. So do mistakes: what went wrong and the rule that came of it go in the project's `docs/LESSONS.md`, plans are checked against it, every agent is given it, and a rule that a lock can enforce is enforced. A rule that is only written down says so. Each project keeps one `docs/ROADMAP.md` that shows the whole project and its current position on one screen.

5. **Builders do not grade their own work.** A fresh subagent that did not write the code reviews it. Nor does a builder silence the grader: a finding from any check is fixed or left standing, and suppressing it is the owner's decision on that specific finding.
   Source: Anthropic, "How the Claude Code team thinks about verification" (Addy Osmani, 16 November 2026): a separate grader improved task success by up to 10 points in internal testing on structured file generation, which is not coding work; "Adding a second, more expensive, reviewer on top of the primary one is often a worse approach than tuning the primary."

6. **A hook is code that runs without asking.** Every plugin with hooks adds latency to each turn and runs outside the model's permission checks. Install few, and read what changed before updating. Know what each tool sends home: analytics are switched off unless the owner decided to keep them, and that decision is written in `SCOUT-LOG.md`.

7. **Prefer what Claude Code ships.** When the product gains a feature natively (memory, scheduling, worktrees, review), drop the plugin that did the same job.

8. **Facts come from the primary source.** A licence is read in the licence text, a price on the vendor's pricing page, a limit or a capability in the official docs, the model card or the code, an install command in the repository's own README. A blog, a comparison, a video or another model's summary is a lead for finding that source, and is never the evidence. When the primary source can be reached, it is read before the claim is made; "I would check this before committing" means the check was skipped. What could not be confirmed is marked unconfirmed, with what was tried. A warning is held to the same standard as a recommendation: a risk, a cost or an obstacle is checked before it is raised, and one that rests on "usually" or "reportedly" is looked up or left out. Caution without the facts is not care; it only moves the guess. And the facts are current: a model's memory of which models, libraries and versions exist is older than today, so candidates are taken on the day from each maker's own website and announcements first, then its release list on the hub or registry, newest first, with the date of the check. A hub shows only what was uploaded there. The whole current field is put in front of the owner, each candidate with what was confirmed about it; one that looks unsuitable stays listed with its reason, because narrowing the field is the owner's decision.

9. **No caveats.** A tool is in the stack only if all of these are true, checked by doing them, not by reading about them:
   - it installs by the route its own documentation gives, and that route works today
   - it can be switched on and off per project
   - it can be removed completely by a documented command, leaving settings as they were
   - it does what its documentation says
   A tool that fails any of these is not kept with a warning. It is replaced, or dropped, straight away. The same test applies to every replacement the weekly sweep proposes: a candidate is installed, switched and uninstalled in a throwaway setup before it is put to the owner.
   Source: our own review, December 2026.
