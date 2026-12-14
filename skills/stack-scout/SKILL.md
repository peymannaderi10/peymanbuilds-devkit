---
name: stack-scout
description: Research sweep for the engineering devkit. With no argument it is the weekly sweep of the devkit itself: new findings on how to set up coding agents, changes to the tools in the stack, and better replacements. With the argument `project` it finds the skills and tools that fit this project's own stack and work, by reading the project and searching for what fits it, and installs them for this project only. Use when the user types /stack-scout or /devkit:stack-scout, when the session-start note says the weekly sweep is due, when the user asks whether the stack or its methods are still the best available, or when work in a project needs a kind of skill (design, motion, a framework, a toolkit, a domain) that the session does not have.
argument-hint: [project]
---

# Stack scout

The sweep answers one question: **knowing what is known this week, would we still set things up this way?** It covers methods as well as tools. A new finding about how agents should be organised matters more than a new repository.

It proposes. It never installs, updates or edits the stack without the owner's approval.

## Two scopes

Argument: `$ARGUMENTS`.

- **No argument: the weekly sweep.** It is about the devkit, the general method every project uses, and never about the project that happens to be open. Everything from "Read first" down to "After approval" describes it.
- **`project`: what this project should build on.** Two things: the skills that fit this project's stack and work, and established open-source tools that already do one of its main jobs. The devkit ships the method and no skills for any one kind of project, so this is how every project gets its own. Go to "Project scope" at the end of this file and follow only that section.

## Read first

- `${CLAUDE_PLUGIN_ROOT}/devkit/stack.json`: the tools, by role
- `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/marketplace.json`: the exact commit each third-party plugin is pinned to
- `${CLAUDE_PLUGIN_ROOT}/devkit/PRINCIPLES.md`: the design rules and their sources
- `${CLAUDE_PLUGIN_ROOT}/devkit/SCOUT-LOG.md`: what earlier sweeps decided, so settled questions are not reopened without new evidence
- the last sweep's report: run `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" last-sweep` for its path. Its date is the date of the last sweep, and its "Installed versions" table is the baseline to compare against. If it prints `none`, this is the first sweep: look at the last 30 days

## Research

**Before starting any agent, ask the owner which model the sweep's agents run on,** unless they have already said in this conversation. Give the choices `same` (the chat model: strongest, dearest), `opus`, `sonnet` and `haiku`, and recommend `sonnet`: these agents read and search, and you re-open every source yourself before it reaches a proposal. Pass the answer as `model` on every agent you start.

Run the three sweeps as parallel subagents so the search results stay out of this conversation. Tell each one it is read-only: no installs, no edits. Each reports findings with links and dates. Re-open the source yourself for every claim that ends up in a proposal; a subagent's summary is a lead, not evidence. Look at the period since the last sweep; on a first run, the last 30 days.

**A. Methods.** Has anything been published that changes how a coding agent should be set up?
- Anthropic engineering blog, the Claude blog, and the Claude Code docs and release notes. These come first, because the stack runs on Claude Code.
- The engineering and research blogs of the other major AI labs that publish on building and running coding agents (for example OpenAI, Google and Google DeepMind, Microsoft, Meta). A finding about method (how to organise agents, context, memory, review, evaluation) carries over whoever published it. A finding about one lab's own product does not; leave those out. Name the lab and link the original post in the report. Open each lab's own engineering or research blog index and read the titles for the period; one combined web search is not a check. In the report, list each lab as opened, searched only, or unreachable.
- Give a lab's finding the same test as any other: read it at the original, say what evidence it rests on (a benchmark, a production account, an opinion), and say whether that evidence is about coding work.
- Then: talks and write-ups from the people who maintain the tools in the stack.
- Compare each finding with `PRINCIPLES.md`. Does it support a principle, contradict one, or add one? The principle "skills, not specialised agents" came from exactly this kind of finding.
- Check whether Claude Code now ships something a plugin in the stack provides.

**B. The current stack.** The skills directory's command-line tool is pinned too, as `skills_cli` in `stack.json`; check its releases and propose a newer number when there is a reason. Each third-party plugin is pinned to one commit in `marketplace.json`, so nothing updates by itself: a newer upstream version is something to evaluate and propose, never something that has already arrived. Start by recording what is installed: run `claude plugin list --json` and each command-line tool's `--version` (call a tool by its full path if it is not on PATH). Then, for every plugin under `plugins` and every tool under `cli` in `stack.json`, check the points below. For the tools under `watch`, check only for security problems, signs of abandonment, and whether a release fixes a problem the decision log is waiting on.
- releases and changelog since the last sweep: renamed commands, breaking changes, new hooks, new telemetry
- open security problems
- signs it is abandoned: no commits or releases for about 60 days, maintainers gone quiet
- whether the commands in `${CLAUDE_PLUGIN_ROOT}/devkit/templates/` still exist

**C. Challengers.** For each role the method has (the engine in each mode, plan state and the finish-line gate, restraint, the context budget and carry-over, memory upkeep, lessons and locks, browser checks, security testing):
- look at GitHub trending and topics, Hacker News, and r/ClaudeCode for candidates
- search the skills directory, once per role, with the version pinned as `skills_cli` in `stack.json`: `DISABLE_TELEMETRY=1 npx -y skills@<version> find "<the role, in two or three words>"`. It prints up to 25 results with install counts and changes nothing on disk. Every result is a lead: the directory does not vet what it lists and install counts can be inflated, so open the repository and note its stars, its maintainers and when it last changed. A high install count beside a handful of stars is a warning. Never run its `add` command in a sweep, and never install its `find-skills` skill
- social media is a lead, never evidence
- then one look that is not tied to a role: what has become widely used among coding-agent tools since the last sweep that does a job the method has no role for? Name the job, and say whether the method should have that role. A new kind of tool is found this way, not by chance

**D. What the projects on this machine use.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" project-skills`. It lists every skill and plugin that `/stack-scout project` installed, with its project, its source and the date. If it prints `none`, skip this part. For each distinct one:
- open its repository: a newer release, open security problems, signs it is abandoned
- search once for the job it does, the same way as in C, and say whether something better established has appeared since it was installed
- report Keep, Update or Replace, with the projects it is installed in

A replacement is proposed here and applied in the project, by running `/devkit:stack-scout project` there; the sweep changes no project. The devkit's repository keeps no list of such skills: what one person's projects use is that person's record, on their machine.

## The bar for a change

Recommend a change only when one of these is true:
- a principle changed, and a tool no longer fits it
- a tool broke, was abandoned, or has a security problem
- Claude Code now does the job natively
- a challenger does the same job with fewer hooks or less context, or fixes a failure that actually happened and is written down

**A broken tool is urgent.** If a tool in the stack no longer installs by its documented route, cannot be switched off, cannot be removed cleanly, or stops doing what its documentation says, do not write a workaround or a warning. Put a replacement, or its removal, at the top of the report and say it is urgent. A stack with caveats is not acceptable.

**Every candidate passes the admission test before it is proposed.** This is the one place the sweep installs anything, and only in a throwaway setup that is deleted afterwards (a temporary config folder set through `CLAUDE_CONFIG_DIR`, and an empty project); never in the real one. The test does not apply to features built into Claude Code. In the throwaway setup, install it by its documented route, switch it on and off, check it does what it claims on a trivial task, then uninstall it and confirm nothing is left in settings or in `claude plugin list --json`. Also read its open issues and pull requests, and when a bug is reported in something the tool relies on (a checker, a guard, an installer), try to reproduce it. Report the result of each step. A candidate that fails any step is not proposed, however popular it is.

Popularity is never a reason to add something nobody needs. But among candidates that do fill a real gap, **prefer the established one**: active maintainers who answer issues, a community that uses it, a track record. That usually shows as many more stars and contributors, and it means more eyes have been on it. A small or brand-new repository needs a strong reason, and you say what it is. "Also good" is not a reason: a new tool has to replace something or fix something.

## Check before reporting

Open the repository itself for every tool you recommend, and for every command you quote. Take commands from its README or docs. Mark anything you could not confirm as unconfirmed. Do not repeat a claim from a blog post about what Anthropic or a maintainer said: find the original, or say it is second-hand.

## Report

Write the report as a file in the system's temporary folder, two pages at most:

1. **Verdict in one sentence.** "No changes" is a good result and should be the usual one.
2. **Methods:** new findings, each with its source, and what it means for `PRINCIPLES.md`.
3. **Stack table:** one row per tool: the installed version, the latest version, and Keep, Update, Replace, Drop or Watch, with the reason.
   **Installed versions:** the list recorded at the start, so the next sweep has a baseline.
4. **Proposed changes:** the exact edits to `stack.json`, `PRINCIPLES.md` and the templates, and any change to a setting or environment variable (for example switching a tool's analytics off).
5. **Could not check:** what was unreachable or unconfirmed.

Then file it: `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" save-sweep <path to the report>`. That stores the report and dates the sweep, which stops the reminder for a week. Do not write into the data folder with the file tools; Claude Code treats it as sensitive. Show the owner the verdict and the proposed changes, and stop.

Present each proposed change on its own, so it can be approved or declined separately: what changes, why, the evidence with links, the risk, and how to undo it. The question is always about the general method, never about the project that happens to be open.

## After approval

Apply only the changes the owner approved, one by one, and nothing they did not answer.

The devkit is a plugin, so its files are replaced on every update. Changes are made in the devkit's repository, not in the installed copy:

- **If the owner maintains the devkit repository** (they have a clone they can push to): make the edits there. That means `devkit/stack.json`, `devkit/PRINCIPLES.md`, the templates, and for a version change the pinned `sha` in `.claude-plugin/marketplace.json`. Add one line per decision to `devkit/SCOUT-LOG.md` with the date, the decision and the reason, including the things the owner turned down. Raise `version` in `.claude-plugin/plugin.json`, commit, and push when the owner says so. Then `node "${CLAUDE_PLUGIN_ROOT}/scripts/update-stack.mjs"` brings this machine up to date.
- **Otherwise:** offer to open an issue on the devkit's repository (its address is in `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`) containing the approved proposals and their evidence, so the maintainer can apply them for everyone. Do not edit the installed copy.

A change to a setting or an environment variable on this machine (for example switching a tool's analytics off) is applied here, after approval, and noted in the issue or the log.

## Project scope

For `/stack-scout project`. Two questions, each answered only as far as the owner asks: **which skills fit this project's stack and work** (steps 1 to 7), and **is there an established tool this project should build on instead of writing its own** ("Building blocks", below). Nothing found here changes the devkit.

The devkit names no skill for any kind of work, in this file or anywhere else in its repository. What fits is found from the project: its language, its framework, its kind of interface, the work it does. Steps 1 and 2 cost no search, so they are always done; research costs the owner's usage, so it happens only on their say.

1. **Read the stack from the project, without searching the web**: its manifests (`Cargo.toml`, `package.json`, `pyproject.toml`, `Package.swift`, `pubspec.yaml`, a game engine's project file), its `CLAUDE.md`, and `docs/ROADMAP.md`. Name the language, the UI toolkit if there is one, the platform (web, desktop, mobile, embedded, game), and the test and build tools.
   - **A command, skill or plugin that the project's documents name is a lead, not a fact.** Before you repeat it to the owner, check that it exists today: this session's skill list and `claude plugin list --json` are the truth, and a document may have been written under an older devkit. A tool the project used before and no longer has is a need with the owner's choice already known: propose finding it again at its own source.
   - **If no stack is chosen yet,** stop here. Choosing the language and framework belongs to the project's kickoff, where the owner is asked what they are building (`/mode hitl`). Say so in one line. This scope starts once a stack exists.
2. **Say what this project needs, in a few lines.**
   - **Needs.** From what step 1 found, name the kinds of skill this project's work would use: for its interface (design, motion), its framework or toolkit, its platform's packaging and signing, its language's testing habits, its domain. Name only what the project shows: a project with no interface has no design need.
   - **Already here.** Read `claude plugin list --json` and the project's `.claude/skills/`. What the project already has covers that need. A plugin listed at user scope loads in every project: say so, since `claude plugin prune` or `claude plugin disable <name>@<marketplace> --scope local` is the owner's call.
   - **Already on this machine.** Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" project-skills`. It lists what the owner's other projects use, each with its source. One that does a job this project needs is the first thing to propose: the owner has read and approved it before.
3. **Ask before doing anything more.** For each need, ask the owner:
   - **Shall I use the one your other project already has?** Only where step 2 found one. Name it, the project that uses it, and why it fits here.
   - **Do you already have a library, kit or repository in mind?** If so, use that. Read it, check it against the bar in step 5, and skip the search.
   - **Are your reference links enough?** For how a screen should look, they usually are. A style guide taken from the references, plus the approved mockup, covers colour, type, spacing, component shapes and motion. A stack-specific skill is for a different thing: building correctly in that toolkit. If the look is the only gap, no skill is needed.
   - **Or shall I look for options?** Say roughly what it costs: a few minutes of research per gap.
   If the owner wants nothing researched, stop here. The toolkit's current documentation through `context7` is the fallback, and it is often enough.
4. **Search only the gaps the owner picked.** Use the skills directory's search, with its version pinned (the number is in `${CLAUDE_PLUGIN_ROOT}/devkit/stack.json` under `skills_cli`) and its analytics off:

   ```
   DISABLE_TELEMETRY=1 npx -y skills@<version> find "<the toolkit or need, in two or three words>"
   ```

   It prints up to 25 results, each as `owner/repo@skill`, an install count and a skills.sh address. It changes nothing on disk. Also look at the toolkit's own repository and documentation, which may publish a skill that the directory lists poorly.

   **Treat every result as a lead, not a recommendation.** The directory does not vet what it lists, install counts can be inflated, and some listings point at skills that no longer exist. So for the few that look right:
   - Open the repository. Note its GitHub stars, who maintains it, and when it last changed. A high install count beside a handful of stars is a warning, not a credential.
   - Bring back at most three candidates per gap, the established ones first: real maintainers, a community, a track record. If the owner gave reference links, prefer the candidate whose components and style sit closest to them, and say why.
   - Do **not** install the directory's own `find-skills` skill. It installs globally with prompts skipped, which this devkit does not allow.
5. **Read before proposing.** Everything a search found goes through this step. One taken from the machine's record at the commit recorded there has been through it already. For the candidate the owner leans towards, pick a specific commit (the full 40-character id of the current one) and read that version's `SKILL.md` and every script it ships. List the skills in the repository without installing anything: `npx -y skills@<version> add "<owner/repo>#<commit>" --list`. Check the same things the devkit checks: does what it says, no hooks, no analytics the owner has not agreed to, no download-and-run at load time, and read its open issues. A candidate that fails is not proposed.
6. **Propose, then install only on a yes.** Say what it is, which gap it fills, how established it is, the evidence, the risk, and how to remove it. The install command skips its own confirmation when an agent runs it, so **the owner's yes in chat is the only confirmation there is. Do not run it before that.** Then install for this project only, pinned to the commit you read, as real files:

   ```
   DISABLE_TELEMETRY=1 npx -y skills@<version> add "<owner/repo>#<commit>@<skill>" -a claude-code --copy -p --audit
   ```

   Never add `-g`. Afterwards confirm the files are under the project's `.claude/skills/` and that `skills-lock.json` records the commit. If the audit prints a warning, show it to the owner and let them decide. To take a skill out again: `npx -y skills@<version> remove <skill> -a claude-code -y`.

   If it is a Claude Code plugin with its own marketplace, install it the plugin way instead, with `--scope project`.

   **One from the machine's record** is installed the way its source says: `<owner/repo>#<commit>@<skill>` with the command above, `<plugin>@<marketplace>` with `claude plugin install <plugin>@<marketplace> --scope local`. After a plugin install, ask the owner to type `/reload-plugins`; you cannot run it for them. Confirm with `claude plugin list --json`. Install for this project only: at user scope it would load in projects it does not fit.
7. **Record it, in two places.**
   - In the project, under "Decided" in `docs/ROADMAP.md`: one line per skill added or turned down, with the date, what it is for in this project, the skill name to load, and anything to watch when using it that the reading in step 5 turned up (analytics, a known error, a set-up step). This line is how later sessions know which skill does which job here.
   - For the machine: `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" skill-added "<project folder>" <name> "<source>" "<job>"`, where the source is `<plugin>@<marketplace>` or `<owner/repo>#<commit>@<skill>` and the job is what it does in a few words (the kind of work and the stack it fits). The weekly sweep reads this list to check what projects use for replacements.

   Taking one out again: `claude plugin uninstall <plugin>@<marketplace> --scope local`, or the `remove` command above; then `skill-removed "<project folder>" <name>` with the same script, and a line under "Decided".

### Building blocks: established tools to build on

Writing from scratch what a well-kept open-source project already does costs the owner time and money, and they should not have to be the one who knows the tool exists. This looks once, at the point where it is cheapest to change course.

1. **Name the jobs.** From `docs/ROADMAP.md` and the handoff, pick the two or three jobs that matter most to the next milestone and that are large enough to be worth not writing: for example training a model, tracking a face in a browser, sending files between two devices, taking payments. Add every tool that the owner or you have already named for a job: **a named tool is a candidate, not a decision**, and it is compared with the alternatives like any other.
2. **Ask before researching,** unless the owner already said yes to this look: "Shall I look for established open-source tools for these jobs? It takes a few minutes of research each." They may strike jobs off, add one, or say no. No is a complete answer.
3. **Research at the primary sources.** One agent, on the model the owner chose for agents, or do it yourself for a single job. For each job, up to three candidates, the established ones first. For each candidate, read at its own repository and documentation, as they stand today:
   - what it does, and what part of the job it would save
   - how established it is: who maintains it, the date of its latest release, its stars and contributors
   - its licence, read in the licence file, and whether that fits how this project will be used and shipped
   - what adopting it costs: size, what it needs to run, what it sends over the network, how hard it is to replace later
   - open issues that matter: read the titles of its open issues and pull requests, and say what bears on this use
4. **Put the choice to the owner.** One table per job: the candidates, and always a row for **writing it ourselves**, with what each saves and costs. Recommend one and say why. A candidate you would drop stays in the table with the reason.
5. **The owner decides.** Record each decision under "Decided" in `docs/ROADMAP.md`, with the date and the reason, including what was turned down. Nothing is installed here: an approved tool enters the project through the plan for the phase that uses it.

A mockup made with `/mockup` is still the right first step when polishing a non-web project's screens: it settles the layout, the design tokens and the motion in a form the owner can click through and comment on. The project's own toolkit then builds it.
