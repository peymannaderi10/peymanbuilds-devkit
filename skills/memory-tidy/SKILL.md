---
name: memory-tidy
description: Review this project's Claude memory files for conflicts, stale entries, duplicates and notes that belong in the repository, report each with its evidence, and clean up what the owner approves. Use when the owner types /memory-tidy or /devkit:memory-tidy, asks to clean up, audit or consolidate Claude's memory, or when the session-start note says the memory is due for a tidy.
---

# Memory tidy

Claude's memory for a project is a folder of notes it wrote for itself: a `MEMORY.md` index loaded at the start of every session, and one file per memory read on demand. Nobody reviews those notes, so over time they contradict each other, describe things that no longer exist, and repeat what the repository already says. A wrong memory is worse than none, because it is followed with confidence.

This skill is a review, then a clean-up. **The review changes nothing. The clean-up changes only what the owner approved, item by item.**

Claude Code's own `/doctor prompt-audit` does this job for `CLAUDE.md`, rules and skills. It does not cover the memory folder; this does.

## 1. Read everything

The memory folder is the one your instructions name for this session. Read `MEMORY.md` and every file in the folder, whole. Read the project's `CLAUDE.md`, `docs/LESSONS.md` and `docs/ROADMAP.md` too, because memories are checked against them.

Done when you have every memory's name, type, date if it has one, and what it claims.

## 2. Check each memory, with evidence

A verdict without evidence is a guess. For each memory, look before you judge:

- **Stale.** It names a file, function, flag, command, branch, tool, host or person's role: check that it still exists, with a file search, a text search or `git log`. It gives a date or a deadline: compare it with today. It describes work in progress or a status: check whether that work finished. It was written as a relative date ("next week"): it is stale by construction.
- **Conflict.** It disagrees with another memory, with `CLAUDE.md` or a rule file, with `docs/LESSONS.md`, or with what the code and the installed tools show today. Quote both sides.
- **Duplicate.** Two or more memories hold the same fact or overlap heavily. They become one.
- **Misplaced.** The repository already records it (code structure, a past fix, git history, `CLAUDE.md`), so the memory is a copy that will go stale. Or it is a rule the whole team should have, so it belongs in `docs/LESSONS.md` or `CLAUDE.md`, not on one machine.
- **Thin.** A correction or a project note with no reason and no scope: it cannot be applied well. Mark it for the owner to fill in or drop.
- **Index drift.** A file with no line in `MEMORY.md`, a line with no file, a file missing its frontmatter, or an index near the limit Claude Code loads (200 lines or 25 KB).
- **Sound.** None of the above. Most memories should be.

## 3. Report, and change nothing

One table, the problems first: the memory, the verdict, the evidence in a few words, and what you propose (keep, update to this text, merge into that one, move to this file, delete). Under it:

- **Conflicts, each as a question.** State both sides and ask which stands. Do not pick the newer one, or the one you prefer, by yourself.
- **Protected memories, listed separately.** A caution about something risky or irreversible, and the owner's own stated preferences, are never deleted, weakened or merged away on your judgment, even when they look stale. Ask about each one by name.
- A count of the sound ones.

Then ask the owner what to apply. They may approve everything, some items, or none. Stop here until they answer.

## 4. Apply what was approved

1. Copy the whole memory folder to a sibling folder named `memory-backup-<today's date>`, so every change can be undone.
2. Make the approved changes and no others. A merged memory keeps the reason and the scope from each of its parts. A moved memory is written into the repository file first, then removed from memory.
3. Rewrite `MEMORY.md` so it has exactly one line per remaining file, one line each, and nothing else.
4. Check it: every file is listed, every listed file exists, every file has its frontmatter.
5. Record the tidy, so the reminder waits a month: `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" memory-tidied "<the project's root folder>"`. Record it too when the owner reviewed the report and chose to change nothing.

## 5. Tell the owner

What changed, in counts and by name; what was left as it was and why; where the backup is; and any conflict still waiting for their ruling.
