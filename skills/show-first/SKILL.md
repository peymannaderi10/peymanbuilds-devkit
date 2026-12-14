---
name: show-first
description: Put something in front of the owner to inspect and correct before work is built on it, when only their own look, listen or try can say whether it is right. Use when the user types /show-first, asks to see, hear or try something before going on, or when the next stretch of work rests on something no check of yours can settle.
argument-hint: <what the next work rests on>
---

# Show first

Work built on a wrong foundation is paid for twice: once to build it, and once to find out. Some foundations no test can vouch for, because "right" means the owner has looked at it, listened to it or tried it and said yes. Those are shown first. The owner's look costs minutes; the work that rests on it costs far more.

This holds in every kind of project. The two questions in step 1 are the whole rule. The projects you have seen it used in are not its boundary: put the questions to whatever is in front of you.

Argument: `$ARGUMENTS`, the thing the next work rests on. With no argument, find it: read the plan or the task in hand and ask what it takes for granted.

## 1. Decide whether it is shown

Put two questions to the thing the next work rests on:

1. **Does later work build on it?** If it is wrong, is the cost paid again by everything that comes after?
2. **Can a check with a definite answer settle whether it is right?** A test, a measurement, a comparison with a known answer, a rule. Your own impression of how it looks, sounds or reads is not such a check: it is the judgment the owner is there to make.

- Yes, then no: show it. Go on to step 2.
- A check settles it: run the check, report the result, and build nothing to look at.
- Nothing builds on it: say it in a line and carry on.

Done when you have told the owner, in one sentence each: what the thing is, what work rests on it, and why no check of yours can settle it.

## 2. Choose the form from the thing

The form is the smallest one that shows the thing as it will be used and gets the owner's answer back in the shape the next step needs. That is two choices.

**What is shown:**

- **The thing itself,** where it exists in a form the owner can open: a file, a running program, a rendered result. Say what to look at.
- **A sample,** where it is many of one kind. Choose it to include the cases most likely to be wrong. Say how you chose it and how many there are in all.
- **A stand-in,** where the thing does not exist yet and building it is the expensive part: the cheapest one that would expose a wrong direction. For a screen's direction, one plain screen is enough; `/devkit:mockup`, with its rounds of comments, is for polishing a screen once the project's core is proven.

**How the answer comes back:**

- **As a yes or a remark,** where that is all the next step needs. The owner answers in chat.
- **As corrections,** where the next step will read the owner's version of the thing: they will remove, add or change items in it. They correct on the thing itself, on a page that saves the result (step 3), never by describing changes in chat or editing a data file by hand.

Done when both are chosen and you can say why a smaller form would not do.

## 3. A page that takes corrections

Only where the answer comes back as corrections. The page is an internal tool: plain HTML, CSS and JavaScript, one page, no framework, no design skill.

- **It says what is being confirmed,** at the top, and what will be done with the answer.
- **Each item is shown the way the next step will use it:** the mark on the thing it marks, not a table of numbers that describes it.
- **The owner changes an item in place:** removes it, adds one, moves or rewrites it. One action passes the rest as right.
- **It saves as they go.** `fetch('/__devkit/save/<name>', { method: 'POST', body: JSON.stringify(state) })` makes the devkit's server write `<name>.reviewed.json` into the served folder. Read that file when the page opens, so a reload loses nothing.
- **Remarks, where a correction is not enough:** add `<script src="/__devkit/comments.js" data-mockup="<name>"></script>` before `</body>`. It lets the owner pin a comment on anything on the page, saved to `comments.json`.

Put the page and what it shows in one folder, and serve that folder in the background:

```
node "${CLAUDE_PLUGIN_ROOT}/devkit/mockup/serve.mjs" <folder>
```

The server sends nothing from outside that folder, and it sends whole files: cut anything long into short pieces first.

Check it yourself with `playwright-cli` before the owner sees it: the page loads, `console` shows no errors, and a change made on the page arrives in the saved file.

## 4. Put it in front of the owner, and stop

Tell the owner four things: what they are looking at, what to look for, how to say it is right or change what is not, and what you will build on it once they answer. When it could be mistaken for the finished thing (a plain test page, a sample, a stand-in), say first what it is not.

Then stop. The work that rests on it starts after their answer. In Autonomous mode the mode's own rule applies (**Show early, keep building**): tell them what to open and carry on, and stop only for a thing the handoff says they want to see first.

## 5. Take the answer in

1. Read what they saved and what they said. Turn it into the form the next step reads, and keep what you showed beside it, so the difference between the two stays on record.
2. **Look at the corrections as a whole before using them.** Many corrections of one kind mean the step that produced the thing is wrong. Say so, and fix that step, before the owner corrects the rest by hand.
3. Record it under "Decided" in `docs/ROADMAP.md`, or in `docs/HANDOFF.md` where there is no roadmap: what was shown, the date, what the owner changed, and what their yes covers. Record only what they saw and answered; a choice you made afterwards goes back to them first.
4. Their yes covers the thing as shown. When it is made again or grows, the new part is unseen: say so, and show the difference, not the whole again.

Done when the next step reads the owner's version, and the record says what they confirmed.
