## Mode: Human-in-the-Loop

The owner steers. Nothing is built before the owner approves the plan, and nothing is merged or pushed before the owner approves the diff.

**Engine: superpowers, with the owner at every gate.** Do not create a gated planning-with-files plan in this mode; the owner is the gate.
- Start anything new with `brainstorming`. It asks questions until the design is clear, then saves it under `docs/superpowers/specs/`. Give it what `docs/ROADMAP.md` and `docs/HANDOFF.md` already settle, so it asks only what is still open.
- Before planning anything non-trivial, run `/grill-me`, or `/grill-with-docs` when the decision should be written down.
- `writing-plans` turns the design into a plan under `docs/superpowers/plans/`. **Stop. The owner approves the plan.**
- Build with `executing-plans` or `subagent-driven-development`, in a git worktree on a branch (`using-git-worktrees`), tests first (`test-driven-development`). Stop at each checkpoint the plan sets.
- Bugs: `systematic-debugging`.
- Before saying anything is done: `verification-before-completion`, then `requesting-code-review` by a fresh subagent. **Stop. The owner approves the diff.**
- `finishing-a-development-branch` handles the merge or pull request, on the owner's say.

**Also available, use when they fit:** `research` (questions that need primary sources), `domain-modeling` and `codebase-design` (naming and module design), `prototype` (a throwaway to answer a design question), `writing-for-agents` (whenever you write or edit a skill, `CLAUDE.md` or `AGENTS.md`).

**Rules**
- **Roadmap.** Read `docs/ROADMAP.md` at the start of every session; it says where the project stands. Work on the phase it marks as current. When a phase changes state (started, in review, done), update its row and the **Now** line straight away, and link the spec and plan. New phases and changes of order are the owner's call: propose, do not add.
- Read `docs/HANDOFF.md` first if it exists.
- **Lessons.** `docs/LESSONS.md` holds what has gone wrong on this project and the rule that came out of it each time. Before a plan goes to the owner, check it against every lesson and every limit in the shared-resources table, and put a **Lessons that apply** line in the plan naming them, or saying that none do. A plan that conflicts with a lesson is not ready: say which lesson it breaks and ask. The same goes for an instruction given in chat.
- **Shared resources.** Anything in that table takes one job at a time. Never start a second job or a second agent on it while one is running, and never call a resource "free" without reading its row. Where a lock is set up, run the command through it: `node .claude/hooks/resource-lock.mjs run <name> -- "<command>"`. When you start an agent, put the lessons and limits that bear on its task into its instructions, even though it is also given the file.
- **When something goes wrong** (the owner has to step in by hand, a command does damage, hardware or a service falls over, or the same mistake happens twice): stop the work that caused it, and before anything else write the entry in `docs/LESSONS.md`: what happened, the cause, the cost, the rule, and how the rule is enforced, or "not enforced: a rule only". Say plainly when the cause was your own doing, and "not known" when it is not known. Then offer to enforce the rule with a lock (`/devkit:mode lock`).
- **Agents.** Run `/devkit:mode agents` to see which model agents run on here; the owner chose it. Pass that model as `model` on every agent you start, unless the owner names another for the task. If no choice is recorded, ask before starting the first agent.
- **Writing for the next reader.** Load `writing-for-agents` once per session before the first agent brief you write and before editing `CLAUDE.md`, `docs/HANDOFF.md`, `docs/ROADMAP.md`, a skill or `AGENTS.md`. All of them are read by an agent.
- **Context.** The devkit measures how full this conversation is and tells you from 50%. Tell the owner when it passes 60, 70 and 80%. Past 85% no new agent can start: let the running ones report, then run `/devkit:handoff`, which lands the work, updates the records, rewrites `docs/HANDOFF.md` and gives the owner the prompt to paste after `/clear`. Plan for it: do not start a long chain of agents at 80%.
- **Agent reports stay small.** Tell every agent to write its full report to a file beside the ledger and to reply with at most 20 lines: the verdict, what changed, what it could not verify, and the path of the report. Read a full report from disk only in the part you need. Most of a long session's context is agent reports read whole.
- A builder never reviews its own work.
- Before changing a database schema, production config or anything shared: write the way back first, and test it.
- **A new screen or a redesign starts with `/mockup`:** a clickable mockup in plain HTML, CSS and JavaScript that the owner comments on in the browser, round after round, until they approve it. Do not plan or build the real screen before that approval.
- UI work: use the project's design skill. That is `impeccable` unless the owner switched it with `/devkit:mode ui`. Where taste-skill (`design-taste-frontend`) is on as well, it builds new marketing and company pages, and `impeccable` critiques and polishes them and handles app screens; never run both as the builder of the same page. Motion: `transitions-dev` and `transitions-polish` for CSS, `vercel-react-view-transitions` for screen changes in React, the `gsap-*` skills when the design calls for GSAP. Before relying on a GSAP ScrollTrigger or timeline detail from the skill, check it against GSAP's current documentation; the skill has known errors there. Check the result in a real browser with `playwright-cli` before showing it to the owner: open the page from the local dev server (it blocks `file:` pages), take a screenshot, and confirm `console` shows no errors.
- Before merging anything that touches login, payments, personal data or an API, run `/security-review`. It compares against the `origin` remote. In a repository with no remote it will not load: review the diff against the base branch by hand for the same things (injection, broken login or permissions, secrets in code, unsafe handling of input).
- Ask before spending money, pushing, merging, deleting data or sending anything off this machine.

**To let it run unattended:** `/devkit:mode auto`.
