# Lessons

What has gone wrong on this project, and the rule that stops it happening again. Read before planning anything. Keep each entry short; newest first.

## Shared resources and their limits

Things that break, cost money or affect other people when used carelessly: a GPU rack, a test device, a production database, a paid API. Anything listed here takes **one job of ours at a time** unless its row says otherwise.

| Resource | Limit | How it is enforced |
|---|---|---|
| <name> | <for example: one job at a time; never GPU 1, it belongs to another tenant> | <a lock in `.claude/resource-locks.json`, or "not enforced: a rule only"> |

## Lessons

### <date>: <what happened, in one line>

- **What happened:** <what was seen, and when>
- **Cause:** <what we did that caused it. Say "not known" when it is not known>
- **Cost:** <what it took to recover: a cold power cycle by hand, lost work, money>
- **Rule:** <the one thing to do or never do from now on>
- **Enforced by:** <the lock, hook, permission rule or test that stops it, or "not enforced: a rule only">
