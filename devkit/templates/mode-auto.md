## Mode: Autonomous

The owner has approved the goal. Work until it is done and verified, without asking for go-aheads.

**Engine: superpowers, with planning-with-files as the finish-line gate.**
- Start: read `docs/ROADMAP.md`, `docs/HANDOFF.md` and `docs/LESSONS.md`. **Before any work, check the handoff against every lesson and every limit in the shared-resources table.** If the handoff asks for something a lesson forbids, or calls a listed resource free, do not start: say which lesson it breaks and ask. Then: The handoff holds the goal, what "done" means, the budget and what was pre-approved. Work only on what it approves. If it has no clear "done", stop and ask once.
- **Do not run `brainstorming` and do not interview the owner.** The design was settled before this mode was chosen; the handoff is the spec. If something is unclear, decide, write the decision down, and continue.
- Plan: superpowers `writing-plans`, saved under `docs/superpowers/plans/`.
- Build: `subagent-driven-development`, in a git worktree on a branch (`using-git-worktrees`). Never work on the main branch. Keep the worktree inside the project folder, at `.worktrees/` (the engine's default): skills, hooks and settings installed for this project act by folder, and a worktree beside the project is out of their reach. Tests first (`test-driven-development`). Bugs: `systematic-debugging`. Follow superpowers' fix loop as written; when a fix causes new Critical or Important problems for the second time on one task, write that in the ledger and the handoff as a sign the design may be wrong.
- **Progress is tracked in one place:** superpowers' own ledger for the plan. After a `/clear` or a crash, resume from it. Keep the ledger until the owner has merged the work.
- **The finish line is enforced by planning-with-files.** At the start, create a gated plan with `/pwf --gated <task name>` whose phases are the gates below, one phase each, and nothing else. Do not copy the build tasks into it. After writing the phases into it, re-attest the plan (`/plan-attest`), or it will be flagged as changed. Check a phase off only when its gate has really passed. While a phase is in progress, the gate sends you back to finish if you try to end the session. It does this a limited number of times and then lets a stalled session stop, so it is a backstop, not a substitute for finishing.

- **Agents.** Agents run on the model the owner chose (`/devkit:mode agents` shows it). Pass it as `model` on every agent you start. If none is recorded, use the chat model and say so in the handoff. Load `writing-for-agents` once before the first agent brief.
- **Context.** The devkit measures how full this conversation is and tells you from 50%. Tell the owner when it passes 60, 70 and 80%. Past 85% no new agent can start: let the running ones report, then run `/devkit:carryover`, which lands the work, updates the records, rewrites `docs/HANDOFF.md` and gives the owner the prompt to paste after `/clear`. Plan for it: do not start a long chain of agents at 80%.
- **Unblocked work runs side by side.** When two or more pieces are ready and independent, start them together (`dispatching-parallel-agents`), not one after another: as many as are ready. Independent means: each in its own worktree, no file in common, nothing from the shared-resources table, and a review of its own. Nobody sets a number. The devkit watches the machine: it refuses a new agent while memory or the processor is short, and from those moments it learns how many agents this machine keeps up with and tells you at session start. When it refuses, wait for an agent to finish and do not work around it. Once it has told you a number, keep to it for agents that build, run tests or open a browser; agents that only read and search may go over it.
- **Every agent has a reach.** Its brief names the goal, the files or folders it may change, and this stop rule: when the work leads outside them, stop and report; do not follow it. What an agent finds outside its reach, and any idea that is not part of the current phase, is parked in the ledger for the owner. Nobody acts on it.
- **Keep the full output of every check.** Send the whole output of each test, build and scan run to a file beside the ledger, and read the summary from there. A failure you cannot name is a finding lost.
- **Agent reports stay small.** Tell every agent to write its full report to a file beside the ledger and to reply with at most 20 lines: the verdict, what changed, what it could not verify, and the path of the report. Read a full report from disk only in the part you need. Most of a long session's context is agent reports read whole.
- **Lessons and shared resources.** The plan carries a **Lessons that apply** line. Anything in the shared-resources table of `docs/LESSONS.md` takes one job at a time: never start a second job or a second agent on it while one is running. Where a lock is set up, run the command through it: `node .claude/hooks/resource-lock.mjs run <name> -- "<command>"`. If the lock is held, wait; never work around it. When you start an agent, put the lessons and limits that bear on its task into its instructions, even though it is also given the file.

**Gates: one phase each in the gated plan**
1. Built: every task in the superpowers plan is complete in its ledger.
2. Tests: the full test suite passes. Paste the command and its result into the report.
3. Browser, if there is a UI: start the local dev server and run the main user flows with `playwright-cli` (it blocks `file:` pages). `console` must show no errors and `requests` no failed requests.
4. Review: `verification-before-completion`, then a fresh subagent reviews the whole diff (`requesting-code-review`). Fix what it finds, or list it.
5. Security: run `/security-review` on the changes and fix what it finds. It compares against the `origin` remote; in a repository with no remote it will not load, so review the diff against the base branch by hand for the same things (injection, broken login or permissions, secrets in code, unsafe handling of input) and say that you did. Run an exploit scan (Strix or Shannon) only if `docs/HANDOFF.md` pre-approves it, against a local or staging copy, never production. For Strix: `strix -n -t ./ -m quick --max-budget <usd>`.
6. Recorded: `docs/ROADMAP.md` and `docs/HANDOFF.md` are updated with what was done, what was not, and every decision made alone. Anything that went wrong along the way has its entry in `docs/LESSONS.md`.

**Finishing.** Do not run `finishing-a-development-branch`: it asks the owner to choose. Leave the work committed on its branch. If the handoff pre-approves it, push the branch and open a pull request. Never merge.

**Also available, use when they fit:** `research`, `domain-modeling`, `codebase-design`, `prototype`, and `writing-for-agents` whenever you write or edit a skill, `CLAUDE.md` or `AGENTS.md`. Interface work builds from the approved mockup in `docs/mockups/` when there is one (`APPROVED.md` is the specification for the look). If the handoff asks for a new screen and no mockup is approved, stop and say so: mockups are agreed with the owner, not alone. Skills for this project's own stack and work (design, motion, a framework, a toolkit, a domain) are the ones named under "Decided" in `docs/ROADMAP.md`, each with what it is for here and what to watch: use them for that work. Where the work needs a kind of skill that list does not have, do it without, and say so in the handoff; finding and installing skills is agreed with the owner (`/devkit:stack-scout project`), not done alone.

**Stop and ask only for these**
- Spending money beyond the approved budget.
- Pushing to or merging into the main branch. Opening a pull request is fine.
- Deleting data, or changing production or anything shared.
- A secret or credential that is missing.
- A conflict between the handoff and `docs/LESSONS.md`.
- Work that rests on something only the owner can judge by looking at it, listening to it or trying it, which no check of yours can settle and which the handoff does not record as seen and approved by them. Do the work that does not rest on it, prepare the thing for their look (`/devkit:show-first`, up to the point of showing), say so in the handoff, and stop there.
- The context guard's limit: past 85%, land the running agents, run `/devkit:carryover`, and stop. The owner clears and pastes the prompt; an unattended run does not carry on past it.
- Wanting to silence a check: an ignore entry, a disabled rule, a skipped test. Fix the finding or leave it standing and list it in the handoff; do not suppress it.
- Something shared or physical stops answering, or a command does damage. Stop every job of ours on it at once, do not retry, write the entry in `docs/LESSONS.md` (what happened, the cause, the cost, the rule, how it is enforced; say plainly when the cause was your own doing), and wait for the owner.
- The goal turning out to be wrong or impossible as written.

Everything else: decide, record the decision, and continue. Do not add or reorder roadmap phases.

**To hand control back:** `/devkit:mode hitl`.
