---
name: stack-scout
description: Weekly research sweep of the engineering playbook. Checks for new findings on how to set up coding agents, for changes to the tools in the stack, and for better replacements, then proposes changes for approval. Use when the user types /playbook:stack-scout, when the session-start note says the weekly sweep is due, or when the user asks whether the stack or its methods are still the best available.
---

# Stack scout

The sweep answers one question: **knowing what is known this week, would we still set things up this way?** It covers methods as well as tools. A new finding about how agents should be organised matters more than a new repository.

It proposes. It never installs, updates or edits the stack without the owner's approval.

## Read first

- `${CLAUDE_PLUGIN_ROOT}/playbook/stack.json`: the tools, by role
- `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/marketplace.json`: the exact commit each third-party plugin is pinned to
- `${CLAUDE_PLUGIN_ROOT}/playbook/PRINCIPLES.md`: the design rules and their sources
- `${CLAUDE_PLUGIN_ROOT}/playbook/SCOUT-LOG.md`: what earlier sweeps decided, so settled questions are not reopened without new evidence
- the last sweep's report: run `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" last-sweep` for its path. Its date is the date of the last sweep, and its "Installed versions" table is the baseline to compare against. If it prints `none`, this is the first sweep: look at the last 30 days

## Research

Run the three sweeps as parallel subagents so the search results stay out of this conversation. Tell each one it is read-only: no installs, no edits. Each reports findings with links and dates. Re-open the source yourself for every claim that ends up in a proposal; a subagent's summary is a lead, not evidence. Look at the period since the last sweep; on a first run, the last 30 days.

**A. Methods.** Has anything been published that changes how a coding agent should be set up?
- Anthropic engineering blog, the Claude blog, and the Claude Code docs and release notes. These are the primary sources.
- Then: talks and write-ups from the people who maintain the tools in the stack.
- Compare each finding with `PRINCIPLES.md`. Does it support a principle, contradict one, or add one? The principle "skills, not specialised agents" came from exactly this kind of finding.
- Check whether Claude Code now ships something a plugin in the stack provides.

**B. The current stack.** Each third-party plugin is pinned to one commit in `marketplace.json`, so nothing updates by itself: a newer upstream version is something to evaluate and propose, never something that has already arrived. Start by recording what is installed: run `claude plugin list --json` and each command-line tool's `--version` (call a tool by its full path if it is not on PATH). Then, for every plugin under `always`, `hitl` and `auto` and every tool under `cli` in `stack.json`, check the points below. For the tools under `optional` and `watch`, check only for security problems and signs of abandonment.
- releases and changelog since the last sweep: renamed commands, breaking changes, new hooks, new telemetry
- open security problems
- signs it is abandoned: no commits or releases for about 60 days, maintainers gone quiet
- whether the commands in `${CLAUDE_PLUGIN_ROOT}/playbook/templates/` still exist

**C. Challengers.** For each role (HITL engine, autonomous engine, plan state, restraint, UI quality, browser checks, security testing):
- look at GitHub trending and topics, Hacker News, and r/ClaudeCode for candidates
- social media is a lead, never evidence

## The bar for a change

Recommend a change only when one of these is true:
- a principle changed, and a tool no longer fits it
- a tool broke, was abandoned, or has a security problem
- Claude Code now does the job natively
- a challenger does the same job with fewer hooks or less context, or fixes a failure that actually happened and is written down

**A broken tool is urgent.** If a tool in the stack no longer installs by its documented route, cannot be switched off, cannot be removed cleanly, or stops doing what its documentation says, do not write a workaround or a warning. Put a replacement, or its removal, at the top of the report and say it is urgent. A stack with caveats is not acceptable.

**Every candidate passes the admission test before it is proposed.** This is the one place the sweep installs anything, and only in a throwaway setup that is deleted afterwards (a temporary config folder set through `CLAUDE_CONFIG_DIR`, and an empty project); never in the real one. The test does not apply to features built into Claude Code. In the throwaway setup, install it by its documented route, switch it on and off, check it does what it claims on a trivial task, then uninstall it and confirm nothing is left in settings or in `claude plugin list --json`. Also read its open issues and pull requests, and when a bug is reported in something the tool relies on (a checker, a guard, an installer), try to reproduce it. Report the result of each step. A candidate that fails any step is not proposed, however popular it is.

Stars, trending position and popularity are not reasons. "Also good" is not a reason: a new tool has to replace something or fix something.

## Check before reporting

Open the repository itself for every tool you recommend, and for every command you quote. Take commands from its README or docs. Mark anything you could not confirm as unconfirmed. Do not repeat a claim from a blog post about what Anthropic or a maintainer said: find the original, or say it is second-hand.

## Report

Write the report as a file in the system's temporary folder, two pages at most:

1. **Verdict in one sentence.** "No changes" is a good result and should be the usual one.
2. **Methods:** new findings, each with its source, and what it means for `PRINCIPLES.md`.
3. **Stack table:** one row per tool: the installed version, the latest version, and Keep, Update, Replace, Drop or Watch, with the reason.
   **Installed versions:** the list recorded at the start, so the next sweep has a baseline.
4. **Proposed changes:** the exact edits to `stack.json`, `PRINCIPLES.md` and the templates, and any change to a setting or environment variable (for example switching a tool's analytics off).
5. **Could not check:** what was unreachable or unconfirmed.

Then file it: `node "${CLAUDE_PLUGIN_ROOT}/scripts/state.mjs" "${CLAUDE_PLUGIN_DATA}" save-sweep <path to the report>`. That stores the report and dates the sweep, which stops the reminder for a week. Do not write into the data folder with the file tools; Claude Code treats it as sensitive. Show the owner the verdict and the proposed changes, and stop.

Present each proposed change on its own, so it can be approved or declined separately: what changes, why, the evidence with links, the risk, and how to undo it. The question is always about the general method, never about the project that happens to be open.

## After approval

Apply only the changes the owner approved, one by one, and nothing they did not answer.

The playbook is a plugin, so its files are replaced on every update. Changes are made in the playbook's repository, not in the installed copy:

- **If the owner maintains the playbook repository** (they have a clone they can push to): make the edits there. That means `playbook/stack.json`, `playbook/PRINCIPLES.md`, the templates, and for a version change the pinned `sha` in `.claude-plugin/marketplace.json`. Add one line per decision to `playbook/SCOUT-LOG.md` with the date, the decision and the reason, including the things the owner turned down. Raise `version` in `.claude-plugin/plugin.json`, commit, and push when the owner says so. Then `node "${CLAUDE_PLUGIN_ROOT}/scripts/update-stack.mjs"` brings this machine up to date.
- **Otherwise:** offer to open an issue on the playbook's repository (its address is in `${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json`) containing the approved proposals and their evidence, so the maintainer can apply them for everyone. Do not edit the installed copy.

A change to a setting or an environment variable on this machine (for example switching a tool's analytics off) is applied here, after approval, and noted in the issue or the log.
