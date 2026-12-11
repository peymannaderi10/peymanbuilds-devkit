# /mode lock

`/mode lock` sets up, or shows, a lock on a shared resource, so that a rule in `docs/LESSONS.md` is enforced and not only written down. Use it when the owner asks, on first use for a resource that takes one job at a time, and after any incident on a shared resource. It adds a hook to the project, so the owner approves it first: say what it will add, then do it.

1. Agree the resource's name (letters, digits, `-`) and which commands use it. Write the commands as one regular expression that matches the heavy commands only (for example `train\.py|vllm serve`), not the read-only checks that are safe to run at any time (for example `nvidia-smi`).
2. Copy `<lock script>` to `.claude/hooks/resource-lock.mjs`. It lives in the repository so that it also works for people without the devkit.
3. Add the resource to `.claude/resource-locks.json`, a list: `[{ "name": "gpu", "match": "train\\.py|vllm serve", "why": "docs/LESSONS.md, <lesson>" }]`.
4. Add the hook to `.claude/settings.json`, keeping whatever is already there: under `hooks.PreToolUse`, `{ "matcher": "Bash|PowerShell", "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/resource-lock.mjs\" check" }] }`. Add `.claude/locks/` to `.gitignore`.
5. Prove it in this session: run one guarded command plainly and show that it is refused, then run a harmless command through `node .claude/hooks/resource-lock.mjs run <name> -- "<command>"` and show that it runs. If the plain command is not refused, say so; the hook loads at the next session start if it was added mid-session.
6. Write `a lock in .claude/resource-locks.json` in the resource's **How it is enforced** cell, and in the lesson's **Enforced by** line.

Tell the owner what the lock does not do: it sees only commands Claude runs in this project. It does not stop another person, another tenant, a job started outside Claude, or a guarded command hidden inside a script.

