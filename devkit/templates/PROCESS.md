# <process name>

A job with several steps or "roles", built as a folder instead of a set of agents. This file is the map: the whole process on one screen. One general agent can walk it, and a person can open the folder and see what state it is in.

**Purpose:** <what goes in, what comes out, and who uses the result>

## Stages

| # | Stage | Reads | Writes | Checked by |
|---|---|---|---|---|
| 01 | <name> | <input files> | `stages/01_<name>/output/` | <a person, a command, or a fresh subagent> |
| 02 | <name> | `stages/01_<name>/output/` | `stages/02_<name>/output/` | |

## Layout

```
<process>/
  PROCESS.md              this map
  rules.md                optional: rules every stage shares
  input/                  what the process starts from
  stages/
    01_<name>/
      CONTEXT.md          this stage's instructions
      output/             what this stage produces
      check.md            the verdict on this stage
    02_<name>/
      ...
```

## Each stage's CONTEXT.md

```
# Stage 01: <name>

**Reads:** <exact paths, nothing else>
**Writes:** only this stage's `output/`
**Steps:** <what to do, in order>
**Done when:** <what must be true, in terms someone can check>
```

## Rules

1. A stage reads its own `CONTEXT.md`, the files that lists, and `rules.md`. Nothing else.
2. A stage writes only inside its own `output/`.
3. Every stage ends with `check.md`. Its first line is `pass` or `fail: <why>`, and nothing else on that line. It is written by someone or something other than what did the stage: a person, a test command, or a fresh subagent that did not do the work.
4. The next stage starts only after a `pass`.
5. Status is what is on disk: the stages that have a passing `check.md` are done. Nothing is tracked anywhere else.
6. Test the structure once before relying on it: give a fresh subagent only this folder and ask what state it is in and what to do next. If it cannot tell, fix the map, not the subagent.
