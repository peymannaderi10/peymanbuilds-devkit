# /mode ui

`/mode ui <impeccable | taste | both>` chooses the design skill for this project. With no choice given, say which is on (`claude plugin list --json`) and explain the difference:

- **impeccable** (the default, on everywhere): any interface, including app screens, dashboards and components. It critiques, audits and polishes existing UI, and flags generic-looking work as files are edited.
- **taste-skill** (optional, off until chosen): builds marketing and company websites, one page kind at a time, from its own kit of layouts, photographs and effects, and checks the result in a real browser with its own finish gate. It does not cover app screens.
- **both:** taste-skill builds the marketing pages; impeccable critiques them and handles everything else.

Turning taste-skill on adds a plugin to this project, so the owner approves it first. Tell them, before installing: it needs Node 22 or newer and Chrome, Edge or Chromium; it is about 40 MB; while it is in use it holds the session open until its own checks pass (a finish gate of up to ten minutes); its browser checks load whatever the page references from the network; and the pinned version, 2.5.1, has an open report about its local preview servers (their issue 202), fixed upstream but not yet released.

Run these from the project folder. impeccable is part of the core and stays installed in every case; choosing `taste` blocks its skill and turns its automatic check off for this project only.

| Choice | Commands |
|---|---|
| `taste` | `claude plugin install taste-skill@peymanbuilds --scope local` then `<switch script> ui taste` |
| `both` | `claude plugin install taste-skill@peymanbuilds --scope local` then `<switch script> ui both` |
| `impeccable` | `claude plugin uninstall taste-skill@peymanbuilds --scope local` then `<switch script> ui impeccable` |

The script writes two things and nothing else: a `Skill(impeccable:impeccable)` deny rule in `.claude/settings.local.json`, and `hook.enabled` in `.impeccable/config.json`. Do not try `claude plugin disable impeccable`: the devkit requires it, and the command is refused.

Then ask the owner to type `/reload-plugins`, which loads taste-skill without a restart; you cannot run it for them. Confirm afterwards with `claude plugin list --json`, and say which design skill is on. Never install taste-skill at user scope: it would then compete with impeccable in every project.

