## Engineering devkit

This machine or project uses the devkit plugin. Its files are in `{{KIT}}`: `stack.json` (the tools), `PRINCIPLES.md` (why), `templates/` (the two modes, the roadmap, the process map).

- **Picking a mode.** When the user starts real build work in a project whose `CLAUDE.md` has no `DEVKIT-MODE` block, ask once: Human-in-the-Loop, Autonomous, or neither? Then run `/devkit:mode hitl` or `/devkit:mode auto`. This applies to existing projects as well as new ones. Do not ask for questions, reviews or one-off scripts. If the project's `CLAUDE.md` already describes its own way of working, say in one line where it overlaps with the mode, and let the user decide which wins.
- **Switching mid-project.** `/devkit:mode hitl` or `/devkit:mode auto`.
- **Design before building.** A new screen or a redesign starts with `/devkit:mockup`: a clickable HTML mockup the user comments on in the browser until they approve it. Build it in the real stack only after that.
- **Reusable know-how goes in a skill folder,** not a new agent. Write a single skill with superpowers' `writing-skills`, using `writing-for-agents` for the wording. Build a job with several steps or roles as a folder of stages from `{{KIT}}/templates/PROCESS.md`. Read `PRINCIPLES.md` before adding a tool, a plugin or an agent to any project.
- **The setup is strict and changes only by approval.** Do not install, remove, update or swap any tool in the stack, and do not add a global skill, plugin, hook or connector, unless the user has seen that specific change and approved it. If something better seems to exist, say so and leave it for the sweep.
- **One place for everything.** Shared tooling comes from this plugin. Do not copy skills, agents, commands or hooks into a repository. A repository carries its own `CLAUDE.md`, its settings, and rules specific to its code.
