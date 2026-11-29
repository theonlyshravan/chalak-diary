# Tech Stack

## Application (what ships in the repo)

| Layer | Choice | Why |
|---|---|---|
| UI | React + Vite + TypeScript | Fast to build, small bundle, widely understood by AI agents. |
| Styling | Plain CSS with CSS variables | No build-time surprises. Large type and buttons for phone use. |
| Voice input | Browser Web Speech API (`SpeechRecognition`), locales hi-IN and en-IN first | Free, no keys, works in Chrome on phones. |
| Voice output | Browser `speechSynthesis` | Free, no keys. |
| Command parsing | Deterministic rules parser in TypeScript (regex plus a number-word map) | Predictable, testable, no paid model call, no hallucinated amounts. |
| Storage | Browser `localStorage` behind a small repository interface | No backend needed for the prototype. Easy to swap later. |
| Container | Multi-stage Dockerfile: build with Node, serve static files with nginx | `docker compose up` gives a running app on port 8080. |
| Unit tests | Vitest | Parser and totals are the highest-risk logic. |
| End-to-end tests | Playwright (text-input path, since speech can't be automated reliably) | Verifies the main screen and confirm flow. |

## Speech service boundary

All speech goes through one interface, `VoiceService`, with `startListening`, `stopListening` and `speak`. The Web Speech implementation is the only one for Round 2. A later version can add Sarvam or BHASHINI behind the same interface.

## Third-party dependencies (for the pitch deck)

| Dependency | Use | Risk |
|---|---|---|
| Browser speech recognition | Voice input | Quality varies by browser, accent and noise. Odia and Telugu are weak. Chrome only in practice. |
| Browser speech synthesis | Read-back | Voice options vary by device. Hindi voice may be missing on some phones. |
| nginx and Node base images | Build and serve | Standard, free, open source. |

## Developer tooling (not shipped)

These help build the app and aren't part of the product:

- **Mem0** for agent memory across Claude Code, Codex, Antigravity and Hermes. See MEM0_SETUP.md.
- **Playwright** for end-to-end tests.
- **Gitleaks** or a similar secrets scanner before each push.

## Repository layout

```
chalak-diary/
├── docs/              PRD, scope, tech stack, Mem0 setup
├── src/
│   ├── voice/         VoiceService interface and Web Speech implementation
│   ├── parser/        Command parser and number words
│   ├── ledger/        Entry model, totals, repository
│   └── ui/            Screens and components
├── tests/             Unit tests (Vitest) and E2E (Playwright)
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── AGENTS.md          Shared instructions for every AI agent
└── README.md
```
