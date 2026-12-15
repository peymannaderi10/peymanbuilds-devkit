# The kickoff: a project's first use

The owner has opened a project the devkit has not seen. The kickoff ends when the two of you share one written picture of what is being built and what comes first. The owner's first experience is being asked about their project; the housekeeping is silent.

The kickoff's questions are the same whichever mode the owner asked for, and step 2 always switches `hitl` on for them. **If the owner asked for `auto`,** the kickoff ends in Autonomous without their asking again: step 8 says how. Their one approval is the roadmap in step 7; add no approval of your own between it and the switch.

**What is already in the project stays as it is until the owner decides.** For anything that could get in the way, tell them what you found, what could go wrong if it stays, and what you would do; then do only what they choose.

## 1. Look, quietly

Read without asking anything: whether it is a git repository; the files and folders; `CLAUDE.md`, `AGENTS.md` and `.claude/rules/`; `.claude/settings.json` and `.claude/settings.local.json`; skills, agents, commands or hooks kept in the repository; `.mcp.json`; how tests are run; any `docs/ROADMAP.md`, `docs/LESSONS.md` or older plan. Use no agents yet; their model has not been chosen.

Done when you can say whether the project is **new** (no source code yet) or **existing**, and can list everything from "What can get in the way" that is present.

## 2. Switch the mode on

Run `<switch script> hitl`. It writes the mode's rules into `CLAUDE.md` and blocks the duplicate skills. Say nothing about it yet.

## 3. The opening round

Your first message to the owner. Keep it to these, and wait for the answers:

1. One or two lines on what you found: a new project or an existing one, and the mode is on.
2. **Which model should agents run on?** Follow **agents** in the skill file you came from. Ask this before any agent is started, every time.
3. If the folder is not a git repository: may you run `git init`? Without git there is no way back from a bad change.
4. Each thing from "What can get in the way" that is present: keep, change or remove?

Done when the agent model is recorded and every item has the owner's answer. For a new, empty project this round is usually only the model question; ask it together with the first grilling round in step 5, in one message.

## 4. Existing project only: understand it before asking about it

Read the project until you could explain it to a new team member: what it is for, how it is built, how it runs and how it is tested, what state it is in, and what is unclear or looks unfinished. Use agents on the chosen model for wide reading. If no `CLAUDE.md` describes the code, suggest the built-in `/init` to the owner.

Then tell the owner what you understood, in fifteen lines or fewer, and ask them to correct it. Mark each thing you are unsure of as a question.

Done when the owner has confirmed or corrected the summary. Their corrections outrank what the code seemed to say.

## 5. Grill

Load the `grilling` skill (`mattpocock-skills:grilling`) and run it on one question: **what are we building, and what is the first thing to build?** Its rounds, its recommended answers and its end condition are the method; follow them exactly.

A recommended answer that rests on an outside fact (a licence, a price, what a model or service can do) rests on the primary source: read the licence text, the pricing page, the official docs or the model card before you recommend, and cite it beside the recommendation. A blog or a comparison only points you to that page. When a question offers candidates (models, libraries, services), take them from each maker's own website and announcements as they stand today, then its release list, newest generation first, and say the date you checked; what you remember is out of date. Put the whole current field in front of the owner, each with what you confirmed about it. A candidate you would drop stays on the list with your reason; the owner removes options, you recommend. The same holds for every risk, cost or obstacle you put in front of the owner: check it first, and state it as a fact with its source. If a fact cannot be confirmed in this round, ask the question without a recommendation and say plainly that it is not known.

The design tree must settle at least these before it can be empty:

- who it is for and what it does for them
- **the core:** what the project's worth rests on, such that nothing else is worth building if it does not work or is not good enough; the cheapest real run that lets the owner judge it; and what that run needs as input, got by hand or from a throwaway where no tool for it exists yet. Ask what the owner could do by hand today that a later phase would automate
- what the first milestone is, and what the owner will see working when it is done. It proves the core, unless the owner says the core is already proven
- what is out of scope for now
- the stack: language, framework, where it runs. Recommend one and say why; the owner decides. For an existing project: what stays and what may change
- whether there is a user interface, and whether it is built for the web. A screen is built plain and working until the core is proven; its polish starts with `/mockup` after that, or first when the interface is itself the core
- what the work will rest on that only the owner can judge by looking at it, listening to it or trying it. Each one is shown to them before anything is built on it (`/devkit:show-first`), and goes into the roadmap as a step of its own
- the data it keeps, and the outside services it talks to
- anything that breaks, costs money or is shared with other people or jobs: a GPU machine, a device, a production database, a paid API. Each with its limit
- how it will be tested
- limits the owner works within: a deadline, a budget, a host, rules they must follow
- for an existing project: what the owner wants changed next, why, and what must not change

Done when grilling's own end condition is met: every branch visited, nothing silently assumed, and the owner has confirmed the shared understanding.

## 6. What the project builds on: skills, then tools

The devkit brings the method and no skills for any one kind of project. Once the grilling has settled what is being built and on what stack, find out what this project needs, in one message to the owner with two parts.

**Skills.** Do steps 1 and 2 of the "Project scope" in `/devkit:stack-scout project` now; they read the project and what the owner's other projects already use, and cost no search. Tell the owner which kinds of skill this project's work would use, what is already covered, and ask, for each need, the questions in that skill's step 3. Then follow its steps 4 to 7 for what they choose. Skills that only polish (design, motion) wait until the core is proven, unless the interface is itself the core: name them as a later step, and install none now. A project with no stack yet skips this; a project that needs none is told so in one line.

**Tools.** Ask: "Shall I also look for established open-source tools for the main jobs here, so we do not write from scratch what already exists?" Name the two or three jobs you mean.

- Yes: run the "Building blocks" part of `/devkit:stack-scout project` for those jobs, and bring the owner the choice.
- No, or the project has no job big enough to be worth it: say so in one line and move on.

Tools the owner already named during the grilling go into that comparison too. Done when the owner has answered both parts, and each decision made is ready to be written down.

## 7. Write it down

Load `writing-for-agents` first: these files are what the next session's Claude starts from.

- `docs/ROADMAP.md`, from `<templates>/ROADMAP.md`: the goal, the core, a first draft of the milestones and phases with the core proven in the first, the **Now** line, and under "Decided" each skill installed in step 6 with what it is for here. If a roadmap or plan exists in another form, ask whether to adopt it as is or move it into this shape.
- `docs/LESSONS.md`, from `<templates>/LESSONS.md` without its placeholder rows: the shared-resources table from the grilling, and anything the owner said had gone wrong before. For a resource that takes one job at a time, offer a lock (`/mode lock`). If the same knowledge sits in an older file or in Claude's memory for this project, ask whether to move it here.
- `docs/HANDOFF.md`, at most 60 lines: the goal, what "done" means for the first milestone, the test command, the agent model, and each decision from the grilling in one line with its reason. If the owner asked for `auto`, also what **Switching** in the skill file asks of a handoff going to `auto`, shown to them with the roadmap.

Show the owner the roadmap. Done when they have approved it or corrected it.

## 8. Hand over

End with the next step, stated exactly:

- **The owner asked for `auto`:** do steps 2 to 4 of **Switching** in the skill file you came from now, and start the first milestone. The lines below are for a project staying in Human-in-the-Loop.
- The interface is itself the core, so the first phase is a screen: `/mockup`.
- Otherwise: plan the first milestone with `writing-plans`, all its phases in one plan, from what the grilling settled; `brainstorming` is for what is still open. Start now, in the background, any long preparation its later phases need (the mode's rules say which).
- A gap from step 6 that the owner chose not to fill yet: name it in one line, with `/stack-scout project` as the way to fill it later.

## What can get in the way

- **Existing Claude settings.** Read `.claude/settings.json` and `.claude/settings.local.json` if they exist. Report and ask about:
   - *Hooks.* They run on every turn, without asking. A hook that formats, builds, tests or blocks writes can slow every step, fail the engine's own commits, or stop Autonomous mode half way.
   - *Plugins switched on or off.* Another planning or workflow plugin left on means two sets of instructions at once. One of the devkit's own plugins switched off here (superpowers, mattpocock-skills, planning-with-files, ponytail) means the mode will not work as described.
   - *Permission rules.* A deny rule can block commands the engine needs (git, tests, the browser check). A very broad allow rule removes a safety check during unattended work.
   - *Status line, environment variables, model pins.* They can hide ponytail's strip or force a different model than the user expects.
   - *Whether `settings.local.json` is committed.* `/mode` writes each person's mode into it. If it is tracked by git, one person's mode switch changes everyone's. Offer to add it to `.gitignore`; do not add it unasked.

- **Old instructions.** If `CLAUDE.md`, `AGENTS.md` or files under `.claude/rules/` describe another way of running work (their own orchestrator, phases, agents, hooks or planning files), quote the lines. What can go wrong: Claude gets two sets of rules and follows parts of each, or the old file claims priority and the mode is ignored. Ask which wins. Rules about the code itself (style, architecture, data handling) are not a conflict; leave them alone.

- **Copies in the repository.** List any skills, agents, commands or hooks under `.claude/`, `.agents/` or similar. The `playwright-cli` skill does not count; the devkit's setup puts it there. What can go wrong: a local copy shadows the global one, so the project runs an old or different version, and a second planning or review skill competes with the engine. Ask whether to keep, or move them out of the repository.

- **Connectors.** If `.mcp.json` or the project settings load MCP servers, list them. They are usually fine. Mention any that point at production data, because Autonomous mode works without asking.
