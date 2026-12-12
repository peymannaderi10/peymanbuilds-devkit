---
name: handoff
description: Land the work in progress, bring the project's records up to date, rewrite docs/HANDOFF.md, and give the owner a post-clear prompt that lets a new or cleared session pick up exactly where this one stopped. Use when the owner types /handoff or /devkit:handoff, asks for a post-clear prompt or to wrap up before a /clear, or when the devkit's context guard says the context is past its limit.
---

# Handoff

A cleared session knows nothing this one learned. The handoff is everything it needs, on disk, plus one prompt the owner pastes. The test of a handoff: a fresh Claude that reads only the named files can state where things stand and take the right next action, with no question to the owner that this session could have answered.

Works in both modes. The owner always does the `/clear` and the paste themselves.

## 1. Land

Start no new agent, workflow or long job. For each one still running, wait for its report; do not stop it part-way unless the owner says so. Read each report as it lands and record its result in the project's ledger.

Then stop what this session started and no longer needs: a mockup server, a dev server, a tunnel. Confirm each is gone.

Done when nothing this session started is still running, or each thing left running on purpose is listed with its reason and how to stop it.

## 2. Bring the records up to date

- `docs/ROADMAP.md`: each phase's status, and the **Now** line.
- The plan's ledger (superpowers keeps it under `.superpowers/sdd/<plan>/progress.md`): every task's state, every ruling made, every item deferred, and the next action as its last entry.
- `docs/LESSONS.md`: anything that went wrong this session and is not written down yet.
- Uncommitted work: commit it on its branch if the project commits as it goes, or list the exact files and why they are uncommitted.

Done when the roadmap, ledger and lessons each describe the present, and the state of every working tree is known.

## 3. Rewrite `docs/HANDOFF.md`

Load `writing-for-agents` first. Rewrite the whole file to the present; do not append. At most 60 lines and 8,000 characters, because the next session reads it whole. Point to the ledger and the specs for detail; do not copy them.

It holds, in this order:

1. The date, the mode, and the model agents run on.
2. The goal, and what "done" means for the work in flight.
3. Where everything is: each working tree and branch, the ledger to read first, the specs, plans and design files.
4. What is done, what is in progress, and **the first action to take**, stated exactly. For anything that was in flight: how to tell from disk whether it finished (a commit after a named one, a section in a report), and what to do in each case.
5. Rulings and decisions the next session must carry, one line each, with where the full reasoning is.
6. Limits that bind: budgets, shared resources and their limits, things never to do. Take them from `docs/LESSONS.md`.
7. What is waiting on the owner, numbered.
8. What was built but not verified.

Done when each of the eight is present and the first action could be carried out by someone who was not here.

## 4. Check it cold

Read `docs/HANDOFF.md` as if you had never seen this conversation. For every name, path, number and "the fix" in it, ask whether a new session could resolve it from the files alone. Open each path it names and confirm it exists. Fix what fails.

## 5. Give the owner the post-clear prompt

Print it in one code block, so it can be copied whole. Write it for this project; this is its shape:

```
Continue <project> in <mode> mode. Read these first, in this order, before doing anything:
1. <absolute path to docs/HANDOFF.md>
2. <absolute path to docs/LESSONS.md>
3. <absolute path to the ledger> (read it to the end; its last entry is the next action)
4. <absolute path to docs/ROADMAP.md>

Then tell me in a few lines where things stand and what you will do next, and carry on with <the plan>.
Agents run on <model>. The work happens in <tree> on branch <branch>.
The first action is <the exact first action>.
Do not <each hard limit that would be costly to forget, one per line>.
```

Use absolute paths. Name the limits that cost money or cannot be undone in the prompt itself, even though the handoff has them too.

## 6. Tell the owner

In a few lines: that it is safe to `/clear` (or what is still running and why they should wait), what is committed, what was not verified, and the numbered list of what is waiting on them. Then stop. Do not start new work after a handoff; the next session does that.
