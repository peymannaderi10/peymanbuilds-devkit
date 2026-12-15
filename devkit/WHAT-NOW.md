## You're set up. What to do now

**First, restart.** Type `/exit`, close this terminal, open a new one, and run `claude`. New command-line tools only load in a fresh session. `/clear` is not enough.

**Set ponytail once**

Ponytail is the strip above the prompt. It keeps code small. Set it like this and leave it:

1. Click **Details** on the right of the strip. It opens the full view.
2. In the row `off lite full ultra`, click **full**. The brackets `[ ]` show which one is active.
3. Click **Compact** to fold the strip back to one line.

Each click on a level sends a message to Claude and uses a turn, so pick once and leave it.

What the other controls do, if you want to change something later:

| Control | What it does |
|---|---|
| `off` | Ponytail does nothing |
| `lite` | Builds what you asked and mentions a smaller option in one line |
| `full` | Recommended. Always takes the smallest change that fully solves the task |
| `ultra` | Also pushes back on parts of the request that are not needed. For badly bloated code |
| **Review** | Checks your current changes for bugs, security problems, missing tests and code to cut. Use it before you approve or merge |
| **Audit** | The same check across the whole repository. Occasional health check |
| **Board** | Opens a local page with cost, time and tokens across your projects |
| **Copy** | Copies the current task as Markdown |
| **Details** / **Compact** | Open or fold the strip |
| `/ponytail band` | Hide or show the strip. Ponytail keeps working either way |

The numbers on the strip (cost, tokens, agent time, tests) are information only. They stay on your machine.

**The other tools**

Ponytail is the only tool with a setting to choose. The rest work as installed. A few have a one-time step, per project, when you first use them:

| Tool | One-time step | When |
|---|---|---|
| Matt Pocock's skills | none. **Do not run `/setup-matt-pocock-skills`** | That command sets up his own spec, ticket and build workflow, which does the same job as the engine. Running both gives a project two planning systems. This devkit uses only `/grill-me` and `/grill-with-docs` from his pack, and they need no setup. Run his setup only if you have decided to use his workflow instead of this one in that project |
| `/security-review` | none | Built in. Run it before merging; it checks your changes for vulnerabilities. It needs an `origin` remote; in a repository without one, Claude reviews the diff by hand instead |
| Strix | set `STRIX_LLM` and `LLM_API_KEY`, and have Docker running | Only if you want exploit-proof scans paid by API key |
| Shannon | Docker, Node.js 22+, WSL2 on Windows; `claude setup-token` into `SHANNON_AI_API_KEY` | Only if you want exploit-proof scans on your Claude subscription. Use it or Strix, not both |
| superpowers, planning-with-files | none | |
| playwright-cli | none | It opens pages from a local dev server; it blocks `file:` pages |

**Starting a new project**
1. Make the folder, run `git init` in it, add a remote named `origin` (the built-in security review needs one), and run `claude` there.
2. `/mode hitl`
3. Say what you want to build. Claude asks questions first, then shows you its plan as a short card. It starts at once unless the plan spends money, sends something off your machine or deletes something; then it waits for your yes.

**Picking up an existing project**
1. Run `claude` in the project folder.
2. `/mode hitl`
3. If the project has no `CLAUDE.md`, type `/init` so Claude maps the code first.
4. Say what you want to change. Claude reads the code, asks questions, then shows you its plan as a short card, the same way.

**Before Claude builds on something only you can judge** (how it looks or sounds, whether items are marked correctly, whether a sample is what you meant): it stops and shows you the thing itself, in a form you can correct. `/show-first` asks for that at any time.

**First, the core.** Claude asks what your project's worth rests on and proves that first, as cheaply as it can, for you to judge. Screens stay plain until then.

**Polishing a screen** (once the core works, or whenever you ask)
1. `/mockup` and say what to design. Give links to any sites you want it to follow.
2. Open the address Claude gives you, press **Comment**, click what you want changed, and type what should change.
3. Tell Claude when you are done, and repeat until you approve.

**Skills for a project's own work** (design, motion, a framework, a toolkit, a domain): the devkit installs none by default. `/stack-scout project` reads the project, proposes what fits it and installs your picks for that project only. The kickoff does this once the stack is settled.

**Letting it work on its own** (when you would rather inspect the result than approve each step)
1. `/mode auto`. In a new project it asks its questions first, then starts.
2. Tell it more whenever you like: what you say is the new goal, and it keeps going. It tells you when there is something to look at.
3. `/mode hitl` when you want to approve each result before it is merged again.

**Once a week:** run `/devkit:stack-scout` when the reminder appears, and approve or decline each proposal. Run it once now for the first sweep.

**When something goes wrong:** Claude writes it into the project's `docs/LESSONS.md` (what happened, the cause, the cost, the rule) and checks every later plan against it. For something shared that must take one job at a time, such as a GPU machine or a test device, `/mode lock` turns the rule into a block.

**Long sessions:** Claude says nothing about how full the context is until 75%, then asks you once whether you want to carry over or keep going. Past 85% it stops starting agents and runs `/carryover`, which gives you a prompt to paste after `/clear` so the next session carries on exactly where this one stopped. You can type `/carryover` yourself at any time.

**Claude's memory:** about once a month per project a note says the memory is due for a tidy. `/memory-tidy` reviews it, reports first, and changes only what you approve.

**While you are away:** at a gate that waits on you, Claude first does what does not need you, with several agents at once where the pieces are independent. How many is learned from your machine: the devkit holds a new agent back while memory or the processor is short. `/mode agents` sets the model they run on.

**Handy:** the commands can also be typed in full, as `/devkit:mode`, `/devkit:stack-scout` and `/devkit:setup`. `/mode status` shows the current mode and where the project stands on its roadmap (`docs/ROADMAP.md`).
