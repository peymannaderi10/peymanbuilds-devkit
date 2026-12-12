---
name: setup
description: First-time setup of the engineering devkit on this machine, after the plugin is installed. Installs the browser tool, checks for duplicate installs and conflicts, and offers the optional security tools. Use when the user types /devkit:setup, or when the session-start note says setup has not been run.
---

# Devkit setup

The plugin and the plugins it depends on are already installed; that happened when `devkit` was installed. This skill does the rest, once per machine. Report at the end exactly what you did, skipped and could not do.

## Ground rules

- Show the person the full list of what you will install or change, and wait for a yes, before changing anything. After that, ask again only where a step says to.
- Never overwrite a file or setting without showing the difference and asking.
- If a command fails or a flag is rejected, open that tool's own README and use what it says. Do not guess. Note the difference in your report.
- Leave every plugin and skill that is not part of the devkit alone.

## 1. Look at what is there

- `node --version`, `git --version`, `claude --version`. Node and git are required; stop if either is missing.
- `claude plugin list --json`. Confirm `devkit`, `superpowers`, `mattpocock-skills`, `planning-with-files`, `ponytail` and `impeccable` are installed from the `peymanbuilds` marketplace and enabled.
- **Duplicates.** If any of those five is also installed from another marketplace (for example `superpowers@claude-plugins-official`), tell the person: two copies of the same plugin means every skill and hook twice. Ask whether to uninstall the other copy. Do it only on a yes.
- **An older, file-based install of this devkit.** If `~/.claude/devkit/`, `~/.claude/skills/mode/` or `~/.claude/skills/stack-scout/` exist, or `~/.claude/CLAUDE.md` has a `DEVKIT:START` block, or `~/.claude/settings.json` has a `sweep-due.mjs` hook, tell the person these are the old version and would run alongside the plugin. Ask whether to remove them. Back up `settings.json` and `CLAUDE.md` before editing either.

## 2. The browser tool

`npm install -g @playwright/cli@latest`, then add its skill: `playwright-cli install --skills --global`.

If the `playwright-cli` command is not found afterwards, npm's global folder is missing from PATH (on Windows, `%APPDATA%\npm`). Ask before adding it. If the person says no, install the skill by calling the tool with its full path, `"$(npm prefix -g)/playwright-cli" install --skills --global`, and tell them plainly: the browser checks in both modes will not work until that folder is on PATH.

## 3. Optional security tools: ask first

`/security-review` is built into Claude Code and needs nothing. It needs each project to have a git remote named `origin`.

Offer one of these, not both, and only if the person wants exploit-proof scans:

- **Strix**: needs Docker running and an LLM API key of its own (`STRIX_LLM`, `LLM_API_KEY`), and it spends money when it runs. Its installer is `curl -sSL https://strix.ai/install | bash`: fetch that script and read it before running it. On Windows, check the Strix README for the supported route. Its analytics are on by default; `STRIX_TELEMETRY=0` turns them off. Ask which the person wants.
- **Shannon**: runs on a Claude Pro or Max subscription. Needs Docker and Node.js 22+, and on Windows only runs under WSL2. Commands, from its README: `npx @keygraph/shannon@latest setup`, then `npx @keygraph/shannon@latest start -u <url of a local or staging copy> -r <path to the repo>`. Read its README first, and tell the person to check that Anthropic's terms allow this use.

## 4. Analytics

Tell the person what the installed tools send, and let them decide:

- **impeccable** sends anonymous records of which design directions were shown and picked, and checks for updates daily. Turning this off (`npx impeccable telemetry off`) also stops it fetching design directions for new designs.
- **ponytail** keeps its numbers on this machine unless a webhook is configured. Installing it prints a note about four settings that are not set; the defaults are right.

## 5. The status line: ask first

The devkit can show how full the context is, the session's cost and agent time, the model and the git branch under the prompt, for example `● ctx 61% ▰▰▰▰▰▰▱▱▱▱  $12.35  19m  Fable 5.2  main`. The gauge is green, amber past 60% and red past 85%. The same reading makes the context guard exact; without it the guard estimates from the conversation file and assumes the smaller window, so it may refuse agents earlier than it needs to.

Ask the person whether they want it. If yes:

1. Copy `${CLAUDE_PLUGIN_ROOT}/devkit/statusline.mjs` to `~/.claude/devkit-statusline.mjs`. The copy is needed because the plugin's own folder changes name with every version.
2. In `~/.claude/settings.json`, set `"statusLine": { "type": "command", "command": "node \"<the full path of that copy>\"" }`, using forward slashes. If a `statusLine` is already set, show both and ask which to keep; do not replace it unasked.
3. Tell them it appears at the next session start, and that `/statusline` changes or removes it.

## 6. Automatic compaction: ask first

The devkit keeps long work on track by carrying it over (`/devkit:carryover`), not by letting the conversation be summarised automatically. It refuses automatic compaction when it is triggered, but it is cleaner to switch it off.

Read `autoCompactEnabled` in `~/.claude/settings.json`. If it is not `false`, tell the person what it does and ask whether to switch it off. If yes, set `"autoCompactEnabled": false` there; Claude Code's settings reference says this also switches idle compaction off, and that `/compact` typed by hand keeps working. The same switch is **Auto-compact** in `/config`.

## 7. Report conflicts, do not fix them

Tell the person about any of these you find, and change nothing:

- other large always-on plugin bundles that bring their own agents, hooks or planning commands; they overlap with the engine
- several skills that would all answer the same kind of request

## 8. Prove it works

1. In a new empty temporary folder, run `node "${CLAUDE_PLUGIN_ROOT}/skills/mode/switch-mode.mjs" hitl`, then `auto`, then `status`. Confirm `.claude/settings.local.json` in that folder lists the blocked skills and `CLAUDE.md` gets the mode section. Delete the folder.
2. `playwright-cli --version`.

## 9. Mark setup as done

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" setup-done`. The session-start note stops once that has run. Do not write into that folder with the file tools; Claude Code treats it as sensitive and will refuse.

## 10. Final report

A short table: each item, and whether it was installed, already present, skipped (and why) or failed (with the error). Then anything from step 7.

Then finish with the contents of `${CLAUDE_PLUGIN_ROOT}/devkit/WHAT-NOW.md`, word for word, leaving out the rows for tools the person declined. If PATH was not changed, say in the playwright-cli row that it will not work until npm's global folder is on PATH.
