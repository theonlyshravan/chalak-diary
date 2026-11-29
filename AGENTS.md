# Shared Agent Instructions

These rules apply to every AI agent working in this repo: Claude Code, Codex, Antigravity and Hermes. Claude Code reads CLAUDE.md, which points here. Codex reads this file from the repo root.

## Before you start

1. Read docs/PRD.md and docs/SCOPE.md.
2. Search Mem0 for prior decisions on the task. Use the project name "chalak-diary" as the identifier.
3. Check `git status` and `git log -5`. Don't overwrite another agent's uncommitted work.
4. For UI work, also read docs/UI_UX_DESIGN.md.

## Working rules

- One agent edits the code at a time. Tell the user which agent is active.
- Build only what's in the MVP. Anything else goes to the "Open" list in PRD.md.
- Keep diffs small. Don't rename public functions or reformat unrelated files.
- Every change to parsing or totals needs a unit test.
- Voice output must always read back before saving. Never save an entry without a Yes.
- Never guess an amount. If it's unclear, ask.
- Only Shravan merges to main. Agents push to their own feat/ or docs/ branch.
- Stay inside D:\chalak-diary. Don't write to any other folder.

## Secrets and data

- Never commit real keys. Put placeholders in `.env.example`.
- Never store real personal financial data, phone numbers or API keys in Mem0 memory. Test data only.
- Don't write secrets into docs, commit messages or logs.

## Handoff

- When you finish a step, write a short summary in the commit message and save the key decision to Mem0.
- Stop and ask the user before: deleting files, force-pushing, changing the Docker setup, adding a dependency, or changing scope.

## Definition of done

- `npm test` passes.
- `docker compose up` shows the main screen with no `.env` file.
- The six MVP voice commands work by text input in tests.

## Team coordination

- The status board is docs/STATUS.md. Read it before you start and update it when you finish.
- Owned paths for each agent are in docs/AGENT_BRIEFS.md. Don't edit files outside your paths. Log requests in STATUS.md instead.
- Decisions go in docs/DECISIONS.md and a short copy goes to Mem0.
