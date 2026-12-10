## Mode: Autonomous

The owner has approved the goal. Work until it is done and verified, without asking for go-aheads.

**Engine: superpowers, with planning-with-files as the finish-line gate.**
- Start: read `docs/ROADMAP.md` and `docs/HANDOFF.md`. The handoff holds the goal, what "done" means, the budget and what was pre-approved. Work only on what it approves. If it has no clear "done", stop and ask once.
- **Do not run `brainstorming` and do not interview the owner.** The design was settled before this mode was chosen; the handoff is the spec. If something is unclear, decide, write the decision down, and continue.
- Plan: superpowers `writing-plans`, saved under `docs/superpowers/plans/`.
- Build: `subagent-driven-development`, in a git worktree on a branch (`using-git-worktrees`). Never work on the main branch. Tests first (`test-driven-development`). Bugs: `systematic-debugging`.
- **Progress is tracked in one place:** superpowers' own ledger for the plan. After a `/clear` or a crash, resume from it. Keep the ledger until the owner has merged the work.
- **The finish line is enforced by planning-with-files.** At the start, create a gated plan with `/pwf --gated <task name>` whose phases are the gates below, one phase each, and nothing else. Do not copy the build tasks into it. After writing the phases into it, re-attest the plan (`/plan-attest`), or it will be flagged as changed. Check a phase off only when its gate has really passed. While a phase is in progress, the gate sends you back to finish if you try to end the session. It does this a limited number of times and then lets a stalled session stop, so it is a backstop, not a substitute for finishing.

**Gates: one phase each in the gated plan**
1. Built: every task in the superpowers plan is complete in its ledger.
2. Tests: the full test suite passes. Paste the command and its result into the report.
3. Browser, if there is a UI: start the local dev server and run the main user flows with `playwright-cli` (it blocks `file:` pages). `console` must show no errors and `requests` no failed requests.
4. Review: `verification-before-completion`, then a fresh subagent reviews the whole diff (`requesting-code-review`). Fix what it finds, or list it.
5. Security: run `/security-review` on the changes and fix what it finds. It compares against the `origin` remote; in a repository with no remote it will not load, so review the diff against the base branch by hand for the same things (injection, broken login or permissions, secrets in code, unsafe handling of input) and say that you did. Run an exploit scan (Strix or Shannon) only if `docs/HANDOFF.md` pre-approves it, against a local or staging copy, never production. For Strix: `strix -n -t ./ -m quick --max-budget <usd>`.
6. Recorded: `docs/ROADMAP.md` and `docs/HANDOFF.md` are updated with what was done, what was not, and every decision made alone.

**Finishing.** Do not run `finishing-a-development-branch`: it asks the owner to choose. Leave the work committed on its branch. If the handoff pre-approves it, push the branch and open a pull request. Never merge.

**Also available, use when they fit:** `research`, `domain-modeling`, `codebase-design`, `prototype`, and `writing-for-agents` whenever you write or edit a skill, `CLAUDE.md` or `AGENTS.md`. UI work uses `impeccable`, and builds from the approved mockup in `docs/mockups/` when there is one (`APPROVED.md` is the specification for the look). If the handoff asks for a new screen and no mockup is approved, stop and say so: mockups are agreed with the owner, not alone. Motion: `transitions-dev`, `transitions-polish`, `vercel-react-view-transitions`, and the `gsap-*` skills where the design calls for GSAP; check GSAP ScrollTrigger and timeline details against GSAP's current documentation.

**Stop and ask only for these**
- Spending money beyond the approved budget.
- Pushing to or merging into the main branch. Opening a pull request is fine.
- Deleting data, or changing production or anything shared.
- A secret or credential that is missing.
- The goal turning out to be wrong or impossible as written.

Everything else: decide, record the decision, and continue. Do not add or reorder roadmap phases.

**To hand control back:** `/devkit:mode hitl`.
