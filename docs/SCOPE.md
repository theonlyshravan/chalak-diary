# Scope and Hackathon Rules

## Round 2 (India Runs on Voice, Scaler × Wispr Flow)

**Theme:** Livelihoods and small business.

**Deliverables**
- Public GitHub repo, with no secret keys committed.
- Public or unlisted YouTube demo, at most 3 minutes. Vimeo and Google Drive links are rejected.
- Pitch deck PDF, at most 30 pages and 10 MB. Only text is read. It must cover problem and solution, addressable market, third-party dependencies with cost or availability risks, and go-to-market.
- Live link is optional and is a bonus only.

**Technical requirements**
- `docker compose up` starts the app.
- The main screen shows with no `.env` file and no real keys.
- `.env.example` lists every environment variable with placeholder values.
- The tool is voice-first: end users give input by voice.

**Deadlines**
- Build submission closes 30 Nov 2026, 11:59 pm IST. Submit is final, but failed checks return the submission to draft, so submit by early evening.
- Repo must stay public until Round 3 ends if shortlisted, otherwise until Round 2 results are announced.

## In scope (MVP)

F1 voice entry, F2 spoken correction, F3 daily summary, F4 weekly and monthly summary, F5 undo, F6 text fallback. Full list in PRD.md section 6.

## Out of scope

- Platform, bank or payment integrations.
- Accounts, login beyond a name, cloud sync.
- Tax features, invoices, reminders, WhatsApp bots.
- Native mobile apps.
- Languages beyond Hindi and English as guaranteed, with Odia and Telugu best-effort.

## Scope rules for every agent

1. Build only the MVP features listed in PRD.md. If something new is needed, add it to the "Open" list in PRD.md and ask first.
2. No new dependencies without a one-line reason in the PR or commit message.
3. Mock every external service. No paid API call should be required to run the app.
4. Anything that would commit a secret, or delete data, needs human approval first.
