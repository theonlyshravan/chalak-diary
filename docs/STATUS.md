# Team Status Board

This file is the single source of truth for who is doing what. Mem0 stores decisions. This file stores status. If the two disagree, this file wins.

Update it before you start a task and again when you finish. Keep each entry short.

## Rules

1. Read this file and `git pull` before you touch anything.
2. Claim a task by changing its status to IN PROGRESS and adding your branch name and start time.
3. Only edit files in your owned paths (see AGENT_BRIEFS.md). If you need a change elsewhere, add a line under REQUESTS and wait.
4. When you finish, set DONE, list the files you changed, and write how to verify it.
5. Never mark DONE unless the verification command passes.

## Board

| ID | Task | Owner | Branch | Status | Started | Done when |
|---|---|---|---|---|---|---|
| T1 | Scaffold app, command parser, ledger, totals, unit tests | Claude Code | feat/core | TODO | | `npm test` passes |
| T2 | Interface contract (types and function signatures) | Claude Code | feat/core | TODO | | `src/ledger/types.ts` and `src/parser/index.ts` pushed to main |
| T3 | Mobile UI: mic button, read-back card, Yes/No, totals screen | Antigravity | feat/ui | BLOCKED on T2 | | Screens work with mock data, then with real ledger |
| T4 | Docker, compose file, `.env.example`, secrets scan, E2E text-path tests | Codex app | feat/infra-qa | BLOCKED on T1 | | `docker compose up` shows main screen on a clean clone |
| T5 | Pitch deck text, demo script, README review, status upkeep | Hermes | docs/pitch | TODO | | Deck PDF exported, script ready, README accurate |
| T6 | Demo video (3 min, YouTube, public or unlisted) | Human (Shravan) | n/a | TODO | | Link added to README |
| T7 | Final submission checklist and submit | Human (Shravan) | main | TODO | | Submitted before 30 Nov 11:59 pm IST |

## Handoffs

- T2 must be on main before T3 starts for real.
- T1 must be on main before T4 can test the app.
- T5 can start now using PRD and TECH_STACK.

## Requests

Add one line per request, with the requester, the target task and the reason. Owner marks it resolved.

- (none yet)

## Open risks

- Speech recognition quality in noise and for Odia and Telugu (text fallback covers this).
- Time: aim for T1 to T4 done by early evening. Submission must be done with at least an hour spare.
