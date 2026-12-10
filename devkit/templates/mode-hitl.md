## Mode: Human-in-the-Loop

The owner steers. Nothing is built before the owner approves the plan, and nothing is merged or pushed before the owner approves the diff.

**Engine: superpowers, with the owner at every gate.** Do not create a gated planning-with-files plan in this mode; the owner is the gate.
- Start anything new with `brainstorming`. It asks questions until the design is clear, then saves it under `docs/superpowers/specs/`.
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
- A builder never reviews its own work.
- Before changing a database schema, production config or anything shared: write the way back first, and test it.
- **A new screen or a redesign starts with `/mockup`:** a clickable mockup in plain HTML, CSS and JavaScript that the owner comments on in the browser, round after round, until they approve it. Do not plan or build the real screen before that approval.
- UI work: use `impeccable`. Motion: `transitions-dev` and `transitions-polish` for CSS, `vercel-react-view-transitions` for screen changes in React, the `gsap-*` skills when the design calls for GSAP. Before relying on a GSAP ScrollTrigger or timeline detail from the skill, check it against GSAP's current documentation; the skill has known errors there. Check the result in a real browser with `playwright-cli` before showing it to the owner: open the page from the local dev server (it blocks `file:` pages), take a screenshot, and confirm `console` shows no errors.
- Before merging anything that touches login, payments, personal data or an API, run `/security-review`. It compares against the `origin` remote. In a repository with no remote it will not load: review the diff against the base branch by hand for the same things (injection, broken login or permissions, secrets in code, unsafe handling of input).
- Ask before spending money, pushing, merging, deleting data or sending anything off this machine.

**To let it run unattended:** `/devkit:mode auto`.
