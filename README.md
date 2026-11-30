# Chalak Diary

Voice-first income log for gig drivers in India. Built for the Scaler × Wispr Flow "India Runs on Voice" hackathon.

## What it does

A rider speaks entries like:
- "Airport se Koramangala, 340" — trip fare
- "petrol 200 bhara" — fuel expense
- "tip 50 mila" — tip received
- "cash 120 mila" — cash received

The app reads each entry back, asks "Haan" or "Nahi", saves it, and reads back totals.

## Features

- **Voice entry** — Tap the mic, speak, hear read-back, confirm Yes/No
- **Correction** — Say "nahi, 300 tha" to change the amount before saving
- **Daily summary** — Say "aaj ka hisaab" to hear today's totals
- **Weekly summary** — Say "is hafte ka hisaab"
- **Monthly summary** — Say "is mahine ka hisaab"
- **Undo** — Say "last entry hatao" to delete the last entry
- **Text fallback** — Type instead when voice isn't available
- **Local storage** — No backend, no login, data stays on device

## Totals

- **Earnings** = Trips (app earnings) + Tips + Cash
- **Net** = Earnings − Fuel

## Quick Start (Development)

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Open http://localhost:5173 in Chrome on your phone (or desktop with device toolbar).

## Quick Start (Docker)

```bash
# Build and run
docker compose up

# Or run in background
docker compose up -d
```

Open http://localhost:8080

The app runs with **no .env file** and **no API keys**.

## Six phrases to try

1. `trip 340` — Log a trip fare
2. `petrol 200` — Log fuel expense
3. `tip 50` — Log a tip
4. `cash 120` — Log cash received
5. `aaj ka hisaab` — Hear today's summary
6. `last entry hatao` — Delete the last entry

Also try Hindi number words:
- `teen sau` = 300
- `do sau pachaas` = 250
- `ek hazar` = 1000

## Tech Stack

- **Frontend**: React 19 + Vite + TypeScript
- **Voice**: Web Speech API (SpeechRecognition + speechSynthesis)
- **Parsing**: Rules-based, no AI, no API calls
- **Storage**: localStorage
- **Tests**: Vitest
- **Container**: Multi-stage Dockerfile with nginx

## Project Structure

```
chalak-diary/
├── src/
│   ├── parser/          # Command parser (rules-based)
│   ├── ledger/          # Entry model, totals, localStorage repo
│   ├── voice/           # VoiceService (Web Speech API)
│   ├── ui/              # React components (screens)
│   ├── styles/          # CSS with design tokens
│   ├── App.tsx          # Main app with routing
│   └── main.tsx         # Entry point
├── tests/
│   └── unit/            # Vitest unit tests
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── .env.example
└── package.json
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run oxlint |
| `npm test` | Run Vitest unit tests |

## Browser Support

- **Chrome** (desktop & Android) — Full voice support
- **Edge** — Full voice support
- **Firefox** — Text fallback only (no SpeechRecognition)
- **Safari** — Limited voice support, text fallback recommended

## Design

Follows `docs/UI_UX_DESIGN.md` — a khata-inspired design with:
- Deep green-teal (`khata`) primary colour
- Amber (`bolo`) listening state
- Green (`earn`) for earnings, Red (`spend`) for fuel
- Noto Sans font for Hindi/English/Odia/Telugu
- 56px touch targets, 16px minimum text
- WCAG 2.2 AA contrast

## License

MIT — Built for the hackathon prototype.