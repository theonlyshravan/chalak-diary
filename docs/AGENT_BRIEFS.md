# Agent Briefs

Paste the brief for your agent as its first message. Each brief names what the agent owns, what it must not touch, and how it hands off. Every agent also reads AGENTS.md and docs/STATUS.md first.

---

## Brief: Claude Code (T1 and T2, core logic)

You own the core logic of Chalak Diary. Work on branch `feat/core`.

Read AGENTS.md, docs/PRD.md, docs/SCOPE.md, docs/TECH_STACK.md, docs/DECISIONS.md and docs/STATUS.md first. Then mark T1 and T2 IN PROGRESS in STATUS.md.

Owned paths: `src/parser/`, `src/ledger/`, `package.json`, `tsconfig.json`, `vite.config.ts`, `tests/unit/`.

Do this, in order:
1. Scaffold a Vite, React and TypeScript project in the repo root.
2. Define the types in `src/ledger/types.ts`: Entry, EntryType, Totals. Define the function signatures in `src/parser/index.ts` and `src/ledger/index.ts`. Push these to main as soon as they exist (T2), so the UI agent can start.
3. Build the parser. Input: one spoken or typed sentence. Output: a parsed command. Handle the four entry types, the commands aaj ka hisaab, is hafte ka hisaab, is mahine ka hisaab, last entry hatao, and the correction "nahi, N tha". Handle number words (teen sau, do sau pachaas, ek hazar). Handle mixed sentences.
4. Build totals: earnings = app earnings + tips + cash; net = earnings − fuel.
5. Write unit tests for every parser rule and every total. Include wrong-input cases: zero, negative, unknown type, two entries in one sentence.
6. Run `npm test` until it passes. Mark T1 DONE in STATUS.md.

Do not touch UI files, Docker files or docs other than STATUS.md and DECISIONS.md. Do not add dependencies beyond the scaffold without writing why in the commit message. Commit in small steps, each message in Conventional Commits format.

---

## Brief: Antigravity (T3, mobile UI)

You own the user interface. Work on branch `feat/ui`.

Read AGENTS.md, docs/PRD.md (sections 5 to 8), docs/TECH_STACK.md and docs/STATUS.md first. Wait until T2 is DONE in STATUS.md before you connect to the real logic. Until then, build against mock data.

Owned paths: `src/ui/`, `src/voice/`, `src/App.tsx`, `src/main.tsx`, `src/styles/`.

Build:
1. Main screen: one large round "Bolo" mic button in the centre. Today's totals in large text below it. Phone-first layout.
2. Read-back card: shows the pending entry in large text with a big Yes and a big No. Only one card at a time.
3. Totals screen: rides, fuel, app earnings, tips, cash, earnings, net.
4. Text fallback: a large input field that accepts the same commands, shown when speech is unsupported or fails.
5. `src/voice/`: a `VoiceService` interface with `startListening`, `stopListening` and `speak`, and a Web Speech implementation for hi-IN and en-IN.

Do not parse commands or calculate totals in the UI. Call the parser and ledger from T2. Do not touch `src/parser/` or `src/ledger/`. Do not commit secrets. Mark T3 DONE only when the flow works in Chrome on a phone-sized window.

---

## Brief: Codex app (T4, Docker, security and E2E)

You own packaging, security checks and end-to-end tests. Work on branch `feat/infra-qa`.

Read AGENTS.md, docs/SCOPE.md (technical requirements), docs/TECH_STACK.md and docs/STATUS.md first. Wait until T1 is DONE in STATUS.md before you test the app.

Owned paths: `Dockerfile`, `docker-compose.yml`, `.dockerignore`, `.env.example`, `README.md`, `tests/e2e/`, `playwright.config.ts`.

Do this:
1. Write a multi-stage Dockerfile: build with Node, serve static files with nginx on port 8080.
2. Write `docker-compose.yml` with one service on port 8080. It must start with no `.env` file.
3. Write `.env.example` with placeholder values only.
4. Scan the repo for secrets (use gitleaks or grep for key-like strings). Report any hit to STATUS.md under REQUESTS. Don't fix code in other owners' paths.
5. Write Playwright tests for the text-input path: each of the six commands, a correction, a delete, and a summary total. Run them against the built app.
6. Write README.md: what the app does, how to run it with `docker compose up`, the six commands, and the test command.
7. From a clean clone, run `docker compose up` and check the main screen loads with no keys. Mark T4 DONE only after this passes.

Do not commit real keys. Do not change parser or ledger logic. If a test fails because of logic, log it under REQUESTS for Claude Code.

---

## Brief: Hermes (T5, pitch and documents)

You own the pitch and the written material. Work on branch `docs/pitch`.

Read AGENTS.md, docs/PRD.md, docs/SCOPE.md, docs/TECH_STACK.md, docs/DECISIONS.md and docs/STATUS.md first.

Owned paths: `pitch/`, `demo/`, and the review of README.md (suggest edits in STATUS.md, don't rewrite it).

Build:
1. Pitch deck text, under 30 pages, covering: problem and solution, users and market (only sourced figures, otherwise mark them "to be verified"), third-party dependencies with cost and availability risks, and a go-to-market plan. Include the founder's own story of riding for 6 to 7 months in Bhubaneswar.
2. A 3-minute demo script: four spoken commands, a read-back, a Yes, and the daily summary, with timings.
3. A one-page checklist for the human: video upload, deck export to PDF under 10 MB, repo public, link in README.

Do not write code. Do not claim features that aren't in PRD.md. Mark T5 DONE in STATUS.md when the three items are in `pitch/` and `demo/`.

---

## Rules for the human (Shravan)

- Start the four agents in the order: Claude Code, then Hermes, then Antigravity and Codex once their blockers are DONE.
- Check STATUS.md before you give any agent a new instruction.
- Don't let two agents edit the same file at the same time.
- Merge to main only after the owner marks DONE and `npm test` passes.
