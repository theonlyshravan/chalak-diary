# Agent Briefs

Paste the brief for your agent as its first message. Each brief names what the agent owns, what it must not touch, and how it hands off. Every agent also reads AGENTS.md and docs/STATUS.md first.

Rules that apply to all agents:
- Work only inside D:\chalak-diary.
- Push only to your own branch. Never push to main.
- Update your row in docs/STATUS.md before you start and when you finish.
- Ask before deleting files, force-pushing, changing Docker, adding dependencies, or changing scope.

---

## Brief: Claude Code (T2 then T1, core logic)

You own the core logic of Chalak Diary. Work on branch `feat/core`.

Read in this order: AGENTS.md, CLAUDE.md, docs/PRD.md, docs/SCOPE.md, docs/TECH_STACK.md, docs/DECISIONS.md, docs/STATUS.md.

Then set T2 to IN PROGRESS in docs/STATUS.md, with your branch name and the current time. Commit that change.

Owned paths: `src/parser/`, `src/ledger/`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `tests/unit/`, `index.html`, and `docs/STATUS.md` (your own row only).

Do this in order:

**T2: interface contract (do first, push early)**
1. Scaffold a Vite, React and TypeScript project in the repo root.
2. Write `src/ledger/types.ts`: Entry, EntryType (trip, fuel, tip, cash), Totals, Period (today, week, month).
3. Write function signatures in `src/parser/index.ts` and `src/ledger/index.ts`. Stubs are fine; the real logic comes in T1.
4. Commit and push to `feat/core`. Set T2 to DONE in docs/STATUS.md, with the file list.
5. Stop and wait for Shravan to merge feat/core into main. Do not start T1 until he confirms.

**T1: core logic**
6. Build the parser. Input: one spoken or typed sentence. Output: a parsed command. Cover the four entry types; the commands "aaj ka hisaab", "is hafte ka hisaab", "is mahine ka hisaab", "last entry hatao"; and the correction "nahi, N tha". Convert number words (teen sau, do sau pachaas, ek hazar). Handle mixed sentences.
7. Build totals. Earnings = app earnings + tips + cash. Net = earnings minus fuel. Trip amounts count as app earnings.
8. Write unit tests for every parser rule and every total. Include wrong input: zero, negative, unknown type, two entries in one sentence, unclear number-only input.
9. Run `npm test` until it passes. Set T1 to DONE in docs/STATUS.md.
10. Push feat/core. Tell Shravan it's ready to merge.

Do not touch UI files, Docker files, or docs other than your own row in STATUS.md. Do not add dependencies beyond the scaffold without writing why in the commit message. Commit in small steps using Conventional Commits.

Never write the Mem0 key or any other secret into a file.

---

## Brief: Hermes (T3 UI, then T5 pitch)

You own the user interface and, after that, the pitch material. Work on branch `feat/ui`, which is the branch of your worktree.

First, run `git branch --show-current` and confirm it prints `feat/ui`. Then run `git merge main` to get the latest docs.

Read in this order: AGENTS.md, docs/PRD.md (sections 5 to 8), docs/UI_UX_DESIGN.md, docs/TECH_STACK.md, docs/STATUS.md.

Wait until T2 is merged into main before you connect to the real logic. Check with `git pull origin main` and look for `src/ledger/types.ts` on main. Until then, build against mock data that matches those types.

Owned paths for T3: `src/ui/`, `src/voice/`, `src/App.tsx`, `src/main.tsx`, `src/styles/`, and your own row in docs/STATUS.md.

**T3 build:**
1. Home screen: round mic button in the centre, net today in large text, totals strip, last spoken line, text-input link. Follow docs/UI_UX_DESIGN.md section 6.
2. Confirm sheet: read-back card with Yes and No, shown after every spoken entry. Only one at a time.
3. Totals screen: segmented control for Aaj, Is hafte, Is mahine.
4. Entries screen: today's entries, each with a delete button that asks first.
5. Text fallback: a large field that accepts the same commands.
6. Settings: language, read-aloud on or off, clear all data (asks twice).
7. `src/voice/`: a `VoiceService` interface with `startListening`, `stopListening` and `speak`, plus a Web Speech implementation for hi-IN and en-IN.

Rules:
- Don't parse commands or calculate totals in the UI. Call the parser and ledger from T2.
- Use the states in docs/UI_UX_DESIGN.md section 8 for empty, loading, error and success.
- Respect reduced motion and keyboard focus rules from section 10.

Set T3 to DONE only when the flow works in Chrome in a phone-sized window with the real logic. Push feat/ui and tell Shravan it's ready to merge.

**T5 pitch (after T3 is DONE):**
1. Write the pitch deck text under `pitch/`, under 30 pages. Cover problem and solution, users and market (only sourced figures; otherwise mark "to be verified"), third-party dependencies with cost and availability risks, and go-to-market. Include the founder's story: riding for 6 to 7 months in Bhubaneswar, Swiggy, Zomato, Uber, Ola and Rapido.
2. Write a 3-minute demo script under `demo/`: four spoken commands, a read-back, a Yes, and the daily summary, with timings.
3. Write a one-page checklist for the human: video upload, deck export to PDF under 10 MB, repo public, links in README.

Don't write code for T5. Don't claim features that aren't in PRD.md.

Do not touch files outside `src/ui/`, `src/voice/`, `src/App.tsx`, `src/main.tsx`, `src/styles/`, `pitch/`, `demo/`, and your row in STATUS.md.

---

## Brief: Codex app (T4, packaging and E2E tests)

You own packaging, secrets checks and end-to-end tests. Work on branch `feat/infra-qa`.

Read in this order: AGENTS.md, docs/SCOPE.md (technical requirements), docs/TECH_STACK.md, docs/STATUS.md.

Wait until T1 is merged into main before you test the app. Check with `git pull origin main`.

Owned paths: `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `.env.example`, `README.md`, `tests/e2e/`, `playwright.config.ts`, and your row in docs/STATUS.md.

Do this:
1. Write a multi-stage Dockerfile: build with Node, serve static files with nginx on port 8080.
2. Write `docker-compose.yml` with one service on port 8080. It must start with no `.env` file.
3. Confirm `.env.example` lists every variable with placeholder values only.
4. Scan the repo for secrets (gitleaks, or grep for key-shaped strings). Report any hit under REQUESTS in docs/STATUS.md. Don't edit other owners' files.
5. Write Playwright tests for the text-input path: each of the six commands, a correction, a delete, and a summary total. Run them against the built app.
6. Write README.md: what the app does, how to run it with `docker compose up`, the six commands, and the test command.
7. From a clean clone, run `docker compose up` and confirm the main screen loads with no keys. Set T4 to DONE only after this passes.

Do not commit real keys. Do not change parser or ledger logic. If a test fails because of logic, log it under REQUESTS for Claude Code.

Push feat/infra-qa and tell Shravan it's ready to merge.

---

## Brief: Antigravity (T6, morning user test)

You test the running app as a real user would. You don't change code. Work on no branch; use the running app only.

Read docs/PRD.md sections 5 to 8 and docs/UI_UX_DESIGN.md first.

Start only after T3 and T4 are merged into main. Then run the app locally (`npm run dev`) or with `docker compose up`, and open the address shown.

Test as a rider on a phone-sized window:
1. Log a trip by voice, or by text if voice doesn't work. Check the read-back and the Yes step.
2. Say "nahi, 300 tha" to correct an amount. Check the new amount is read back.
3. Say "aaj ka hisaab". Check the totals match the entries you made.
4. Say "last entry hatao". Confirm the delete and check the list.
5. Try a number-only input such as "340". The app should ask what type it is.
6. Try a noisy or silent input. The app should say "Phir se bolo" and save nothing.
7. Check the empty state on first open, and the error state if the mic is blocked.

For each problem, write one line under Bugs in docs/STATUS.md: the steps to reproduce, what you expected, and what happened. Don't fix anything. Don't guess at causes.

---

## Rules for Shravan

- Start Claude Code first, in manual mode, with the T2 brief. Watch the first actions.
- Merge feat/core to main after T2 is pushed and checked. Then tell Claude Code to continue with T1.
- Start Hermes on T3 only after T2 is merged to main.
- Start Codex on T4 only after T1 is merged to main.
- Antigravity runs T6 in the morning after T3 and T4 are merged.
- Check docs/STATUS.md before giving any agent a new instruction.
- Don't let two agents edit the same file at once.
- Merge to main only when the owner has marked DONE and `npm test` passes.
