# /mode ui

`/mode ui <web | taste | both | off>` turns the web interface set on or off for this project. The set is for interfaces built with HTML and CSS. A project whose interface is built in another toolkit leaves it off and uses `/devkit:stack-scout project`; a project with no interface needs none of this.

The set is pinned plugins from the `peymanbuilds` marketplace, installed at local scope so that they load in this project only:

- **impeccable**, the design skill for any web interface: app screens, dashboards, components, websites. It critiques, audits and polishes, and flags generic-looking work as files are edited.
- **The four motion plugins:** `transitions-dev` and `transitions-polish` (plain CSS), `react-view-transitions` (React 19.3+ or the Next.js App Router), `gsap-skills` (timelines, scroll effects, SVG drawing).
- **taste-skill**, a second design skill, for marketing and company websites only. It builds them one page kind at a time from its own kit of layouts, photographs and effects, and checks the result in a real browser with its own finish gate.

| Choice | Design skill | Plugins the project gets |
|---|---|---|
| `web` | impeccable | impeccable and the four motion plugins |
| `taste` | taste-skill | taste-skill and the four motion plugins |
| `both` | taste-skill builds the marketing pages; impeccable critiques them and handles everything else | all six |
| `off` | none | none |

`impeccable` is the earlier name for `web`.

## With no choice given

Run `claude plugin list --json`. Say which of the six plugins are on in this project and at which scope, and explain the choices. A plugin is on here when its entry has `enabled: true`; a local-scope entry with another folder as its `projectPath` belongs to another project. Recommend `web` for an application, `taste` or `both` for a marketing or company website, and `off` for a project with no web interface.

## With a choice

Run every command from the project folder.

1. **The owner approves first.** Name the plugins this choice adds and removes, and tell the owner about each one being added:
   - impeccable sends anonymous records of which design directions were shown and picked, and checks for updates daily. `npx impeccable telemetry off` stops both, and also stops it fetching design directions for new designs.
   - gsap-skills has known errors in a few ScrollTrigger and timeline details at the pinned commit. The mode's rules have you check those against GSAP's current documentation.
   - taste-skill needs Node 22 or newer and Chrome, Edge or Chromium; it is about 40 MB; while it is in use it holds the session open until its own checks pass (a finish gate of up to ten minutes); its browser checks load whatever the page references from the network; and the pinned version, 2.5.1, has an open report about its local preview servers (their issue 202), fixed upstream but not yet released.

   Done when the owner has said yes to this choice.

2. **Make the installed plugins match the choice.** Read `claude plugin list --json`, then for each of the six:
   - the choice needs it and it is not installed for this project: `claude plugin install <name>@peymanbuilds --scope local`
   - the choice leaves it out and it is installed at local scope here: `claude plugin uninstall <name>@peymanbuilds --scope local`
   - it is installed at user scope, which is how devkit versions before 1.6.0 installed impeccable and the motion plugins: keep the install, and switch it for this project only, with `claude plugin disable <name>@peymanbuilds --scope local` where the choice leaves it out and `claude plugin enable <name>@peymanbuilds --scope local` where the choice needs it and it is off here. Tell the owner which plugins these are, and that `claude plugin prune` removes them from the whole machine. That is a machine-wide change: the owner runs it, or asks you to.

3. **Record the choice:** `<switch script> ui <choice>`. With `taste` it blocks impeccable's skill and turns its automatic check off in this project; every other choice clears that block. It writes a `Skill(impeccable:impeccable)` deny rule in `.claude/settings.local.json` and `hook.enabled` in `.impeccable/config.json`, and nothing else.

4. **Load it.** Ask the owner to type `/reload-plugins`, which loads the change without a restart; you cannot run it for them. Then confirm with `claude plugin list --json` and say which design skill is on.

Install at local scope only. At user scope a plugin loads in every project, and the two design skills would compete everywhere.

A newer pin reaches a project with `claude plugin update <name>@peymanbuilds --scope local`, run from the project folder.
