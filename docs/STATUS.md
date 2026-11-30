# Team Status Board

This file is the single source of truth for who is doing what. Mem0 stores decisions. This file stores status. If the two disagree, this file wins.

Update your row before you start a task and again when you finish. Keep each entry short.

## Rules

1. Read this file and run `git pull` before you touch anything.
2. Claim a task by setting its status to IN PROGRESS and filling in your branch and start time.
3. Only edit files in your owned paths (see AGENT_BRIEFS.md). If you need a change elsewhere, add a line under REQUESTS and wait.
4. When you finish, set DONE, list the files you changed, and write how to verify it.
5. Never mark DONE unless the verification command passes.
6. Agents push to their own feat/ or docs/ branch. Only Shravan merges to main.
7. Stay inside D:\chalak-diary. Don't write to any other folder.

## Board

| ID | Task | Owner | Branch | Status | Started | Done when |
|---|---|---|---|---|---|---|
| T1 | Scaffold app, command parser, ledger, totals, unit tests | Claude Code | feat/core | DONE | 2026-11-30 10:45 | 2026-11-30 12:42 | `src/parser/index.ts`, `src/ledger/index.ts`, `tests/unit/parser.test.ts`, `tests/unit/ledger.test.ts`, `vitest.config.ts`, `package.json`; 75 tests pass, build passes |
| T2 | Interface contract: types and function signatures | Claude Code | feat/core | DONE | 2026-11-30 10:00 | 2026-11-30 10:15 | `src/ledger/types.ts`, `src/parser/index.ts`, `src/ledger/index.ts` pushed to feat/core; Vite scaffold added |
| T3 | Mobile UI: Home with mic, confirm sheet, Totals, Entries, text fallback, Settings | Hermes | feat/ui | IN PROGRESS | 2026-11-30 12:00 | Screens match docs/UI_UX_DESIGN.md and run in a phone-sized browser with the real logic |
| T4 | Docker, compose file, `.env.example`, secrets scan, README, E2E text-path tests | Codex app | feat/infra-qa | BLOCKED on T1 merge | | `docker compose up` shows main screen on a clean clone with no .env |
| T5 | Pitch deck text, demo script, README review | Hermes | docs/pitch | TODO | | Deck text and demo script are in pitch/ and demo/ |
| T6 | Morning test of the running app as a real user, bug list | Antigravity | none (no code changes) | BLOCKED on T3 and T4 | | Bug list written under REQUESTS below |
| T7 | Demo video, 3 minutes, YouTube public or unlisted | Shravan | n/a | TODO | | Link added to README |
| T8 | Deck PDF export (under 30 pages, under 10 MB) | Shravan | n/a | TODO | | PDF saved and checked |
| T9 | Merges to main, repo visibility, final submission | Shravan | main | TODO | | Submitted before 30 Nov 11:59 pm IST |

## Merge order

1. feat/core into main (after T1 passes)
2. feat/ui rebased or merged onto main, then into main (after T3 passes)
3. feat/infra-qa into main (after T4 passes)

After each merge, run `npm test` on main.

## Handoffs

- T2 must be on feat/core and merged to main before T3 starts for real. Until then Hermes may only read the design doc.
- T1 must be merged to main before T4 can test the app.
- T5 can start now using PRD.md, SCOPE.md and TECH_STACK.md.
- T6 starts only after T3 and T4 are both merged and the app runs with `npm run dev` or `docker compose up`.

## Requests

Add one line per request: requester, target task, reason. The owner marks it resolved.

- (none yet)

## Bugs

Written by Antigravity during T6, one line per bug: steps to reproduce, expected, actual.

- (none yet)

## Open risks

- Speech recognition quality in noise and for Odia and Telugu. The text fallback covers this.
- Time: aim for T1 to T4 done by early evening on 30 Nov. Submission needs at least an hour spare.
- Permissions: Claude Code runs in manual mode. Approve each action you have read.
