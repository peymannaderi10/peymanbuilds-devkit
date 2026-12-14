---
name: mockup
description: Design anything a person will look at or use (a web page, an app or desktop screen, a dashboard, a report) as a clickable mockup in plain HTML, CSS and JavaScript, let the owner pin comments on it in the browser, fix what they ask, and repeat until they approve, before any of it is built in the project's real stack. Use when the user types /mockup, asks for a mockup, prototype or design to review, starts polishing a screen or a redesign once the project's core is proven, or gives a reference site to base a design on.
argument-hint: <what to design> | review | approve
---

# Mockup first

**When this comes.** A mockup is polish, and polish comes after the project's core is proven and the owner has said it is worth going on (the standing instructions' **Core first**). Before that, a screen the core needs is built plain and working in the project's own stack, with no mockup: say that in one line and stop here. A mockup comes first in two cases only: the interface is itself the core, or the owner asked for this mockup.

Building a polished screen and then finding the owner does not like it wastes a great deal of work. So the look and feel is agreed in a cheap, static mockup first: plain HTML, CSS and JavaScript, no framework and no build step. The owner clicks through it, pins comments on the exact things they want changed, and the rounds repeat until they say it is right. Only then is it built in the project's real stack.

Argument: `$ARGUMENTS`. With a description, start a new mockup. `review` picks up the owner's latest comments. `approve` closes it out.

This is owner-in-the-loop work. In Autonomous mode, build a mockup only if the handoff asks for one, and stop when it is ready for review.

## 1. Load the design skill, and know who the product is for

The mockup is designed with the project's design skill, from the first decision. Without one the result comes out generic, however good the reference.

1. Find this project's design skill: the one `/devkit:stack-scout project` installed for it. "Decided" in `docs/ROADMAP.md` names it, with what it is for here and what to watch; where there is no roadmap, look for a design skill in this session's skill list. Load it now with the Skill tool, and follow its own setup steps, including any reference it tells you to read before editing an interface. Where the project has two, the roadmap line says which one builds what.
2. The project has none. What you do depends on what the mockup is of.
   - **The product's own interface,** whatever it will be built with: offer the look before designing anything. `/devkit:stack-scout project` reads the project, proposes the design and motion skills that fit it, and installs what the owner picks, for this project only. On a yes, run it, then load the design skill it installed. On a no, or when nothing fits, go on without one.
   - **An internal tool or a review page:** go on without a design skill. It is built plainly.

   Without a design skill, the style guide from the references and the owner's rounds of comments set the bar.
3. If the project has no `PRODUCT.md`, ask the owner before designing anything: who the product is for and what it must feel like. Where the design skill has a set-up step of its own that asks these, run it; otherwise ask yourself, and write the file from the answers. A README says what the product is; only the owner says how it must feel. Put these questions in the same round as the questions in step 2 below, so the owner answers once.

Done when `PRODUCT.md` exists, written from the owner's answers, and one of these holds: the design skill is loaded, the owner has declined the look or nothing fitted, or the mockup is of an internal tool. Nothing is designed before that. If you hand any part of the build to an agent, its brief names the design skill to load, when there is one, and gives it `PRODUCT.md` and the style guide; an agent that builds UI without them builds the generic version.

## 2. Understand what is wanted

Ask until these are clear, a few questions at a time:

- What screens and flows the mockup must show, and who uses them.
- The feel: calm or dense, playful or serious, light or dark, brand colours and fonts if there are any.
- **Reference sites.** Ask whether there are sites or templates whose look, layout or motion they want this to follow. A reference saves more rounds than any description.

If `PRODUCT.md` or `DESIGN.md` exist, read them first and do not ask what they already answer.

## 3. Capture the references, if there are any

For each link the owner gives:

- **With the Claude in Chrome extension connected** (its tools are named `mcp__claude-in-chrome__*`): open the page in the owner's browser and recreate it as a single self-contained file of plain HTML, CSS and JavaScript: layout, spacing, type, colour, components, hover and focus states, and its animations and transitions. Save it as `references/<name>.html` in the mockup folder. Scroll and interact with the page before writing, so that states and motion that only appear on interaction are captured too.
- **Without it:** say that connecting the extension gives a far more faithful capture, and offer to carry on from `playwright-cli` screenshots and the page's styles instead.

Then write `references/STYLE.md`, the style guide taken from the references: the colours, the type scale, the spacing rhythm, the component shapes and their states, and the motion (what moves, how far, how long, which easing), each with the values measured from the reference. Add what the owner said they like about each one. A reference gives the direction; the design skill supplies the craft. Following a reference's colours and shapes without the design skill reproduces the look many other products already share. This guide is what the mockup is built from, and it is usually all that is needed to get the look right: no component library or extra skill is required for that.

## 4. Build one screen and show it

Build the single most important screen first, the one the owner will judge the whole look by, and nothing else. Do it yourself in this session. Serve it (step 6) and show the owner within this first build step, with one question: is this the right direction?

A wrong direction costs one screen to throw away, not thirteen. Done when the owner has seen that screen and said to continue or said what to change. Their answer goes into the style guide.

## 5. Build the rest

Folder: `docs/mockups/<name>/`, one HTML file per screen, with shared `styles.css` and `app.js`.

- **Plain HTML, CSS and JavaScript only.** No framework, no bundler, no install. It must open by serving the folder.
- **Real-looking content.** Believable names, numbers and states, including the awkward ones: an empty list, a long name, an error, loading.
- **Clickable.** Navigation between screens works, and so do the interactions the owner needs to judge: menus, tabs, dialogs, form states.
- **Design tokens at the top of `styles.css`** as CSS custom properties: colours, type scale, spacing, radii, shadows, durations and easings. The real build takes these over, so name them plainly.
- **Quality bar.** The design skill loaded in step 1 sets it; without one, the style guide does. Keyboard focus is visible, contrast passes, and it holds together at a phone width and a wide desktop.
- **Design-check findings.** When the design hook reports a finding on a mockup page, fix it before the owner sees that page, or tell the owner what it is and why it is still there. Look at the rendered page before deciding a finding is wrong; a review frame or a fixture is a reason to tell the owner, and the ignore is theirs to approve.
- **Spend the owner's usage on what they will see.** The owner's comments are the review: their first look comes before any separate critique round or review agent. With a design skill loaded, run one critique with it just before asking for final approval.
- **Motion.** Screen changes and state changes are part of what the owner is judging. Where the project has motion skills (the roadmap's "Decided" list names them), use them. Keep to CSS unless the design needs more. Respect `prefers-reduced-motion`.

Add the comment tool to every page, last thing before `</body>`:

```html
<script src="/__devkit/comments.js" data-mockup="<name>"></script>
```

## 6. Put it in front of the owner

Start the mockup server in the background and give the owner the address it prints:

```
node "${CLAUDE_PLUGIN_ROOT}/devkit/mockup/serve.mjs" docs/mockups/<name>
```

Check it yourself first with `playwright-cli`: every screen loads, `console` shows no errors, and a screenshot of each screen looks right. Check that the page leaves the comment tool usable too: on each screen, at the window size the owner will use, start a comment on something at the bottom edge and confirm its Save button is inside the window and can be clicked. A screen that fills the window and does not scroll is where this goes wrong.

Then tell the owner how to review, in these words or close to them:

> Open the address. Press **Comment** (bottom right), then click the exact thing you want changed and type what should change. Do that for everything you notice, on every screen. To comment on a menu, dropdown or popover that closes when you click elsewhere, open it and press **Alt+C** instead of the button. The comment bar stays on top of anything the page opens, and you can drag it by its grip if it is in the way. Your comments save as you go. Tell me when you are done.

## 7. Answer a round of comments

When the owner says they are done (or `review` is given), read `docs/mockups/<name>/comments.json`. Each comment has the page, a path to the thing they clicked (`el`), a description of it (`thing`), where in it they clicked, the window size, light or dark, and their words. If the server was not used, the owner pastes the comments instead; treat that text the same way.

For every comment in the current round:

1. Find the thing they meant. Use `el` first; if the markup has changed, use `thing` and the page.
2. Make the change. If a comment is unclear, or asks for something that would break another part of the design, do not guess: mark it `not done` and say why, or ask.
3. Record the outcome.

Write `docs/mockups/<name>/answers.json` with an entry for **every** comment id so far, not only the new ones:

```json
{ "round": 2, "answers": { "<comment id>": { "state": "done", "say": "One plain sentence on what changed." } } }
```

`state` is `done`, `changed` (done differently from what was asked; say how and why) or `not done` (say why). Never mark something `done` that you did not do.

Check the changed screens again with `playwright-cli`, then tell the owner, in a few lines: how many done, changed and not done, and anything they need to decide. Ask them to reload, look at the pins (green done, blue changed, red not done), press **Comments** then **Start next round**, and comment again.

Repeat until the owner says it is right. Do not suggest moving on to the build while comments are open.

## 8. Approval and the real build

When the owner approves (or `approve` is given):

1. Stop the mockup server you started.
2. Write `docs/mockups/<name>/APPROVED.md`: the date, the screens approved, the design tokens, the components that appear and their states, the motion (what moves, how long, which easing), and anything the owner said to leave for later.
3. If the project has a `DESIGN.md`, update it from the approved tokens; if it has a roadmap, record the approval there.
4. If the project's real stack is not the web (a desktop toolkit, a mobile framework, a game engine), mention `/stack-scout project`. It asks what the owner already has in mind before researching anything; the style guide and the approved mockup are often enough for the look.
5. The mockup is now the specification for the look. Building it for real is ordinary work in the project's mode and stack: plan it, then build it, taking the tokens and the motion from the mockup and checking each finished screen against the mockup with `playwright-cli` screenshots at the same window size.

Leave the comment tool's script out of anything that is not the mockup.

## Do not

- Do not build the mockup in the project's framework. It stops being cheap to change.
- Do not start the polished build of a screen before the owner has approved its mockup.
- Do not write into `comments.json`. It is the owner's record; yours is `answers.json`.
