# Chalak Diary: Product Requirements Document

Version 0.1 · Owner: Shravan Kumar Satapathy · Status: Round 2 prototype

## 1. Problem

Gig drivers in India (bike riders, auto and cab drivers, delivery partners on Swiggy, Zomato, Uber, Ola, Rapido and similar platforms) earn money all day but rarely know what they kept. Petrol, tips, cash and app earnings are spread across apps and memory. Logging is skipped because riders are tired after a shift, and typing while riding is dangerous and illegal.

The founder rode for 6 to 7 months in Bhubaneswar. He logged for the first 2 to 3 days, then stopped. He came home with no clear picture of his earnings, asked his mother for money by the weekend, and some weeks spent money he had already earned.

## 2. Users

**Primary: the rider.** Bike or scooter rider, auto or cab driver, or delivery partner. Speaks Hindi, English, Hinglish, Odia, Telugu or a local language, often with a regional accent. Uses a phone on a mount, in traffic and noise. Tired at the end of a shift. Literacy varies, and speaking is more natural than typing.

**Secondary: the family member or the rider's own review.** Wants a simple weekly picture of how much the rider earned and kept.

## 3. Goals

- Let a rider log a trip, fuel, tip or cash entry in under 10 seconds, by voice only.
- Let a rider hear today's, this week's and this month's totals by voice.
- Never save a wrong amount. Every entry is confirmed by the rider before it's saved.
- Work end to end on a phone browser for a Round 2 prototype.

## 4. Non-goals (for this prototype)

- No integration with Swiggy, Zomato, Uber, Ola, Rapido or any bank. Payout matching is a future step.
- No login beyond entering a name. No cloud sync.
- No tax calculation or invoicing.
- No offline-first guarantee.
- No production-grade accuracy in every Indian language. Hindi and English are required. Odia and Telugu are best-effort, with a text fallback.

## 5. User stories

- As a rider, I want to say a trip and its fare at a red light, so that my ride is logged without touching the screen.
- As a rider, I want the app to read the entry back and ask yes or no, so that I don't save a mistake.
- As a rider, I want to correct an amount by voice, so that I don't have to type.
- As a rider, I want to say "aaj ka hisaab" and hear what I kept after petrol, so that I know where I stand tonight.
- As a rider, I want weekly and monthly totals by voice, so that I can plan money without checking statements.
- As a rider, I want to undo my last entry by voice, so that a mistake is easy to fix.

## 6. MVP features

**F1. Voice entry.** Tap the mic, speak one entry, hear a read-back, confirm yes or no.
- Types: trip, fuel, tip, cash.
- Amount in whole rupees. Number words are converted to digits.

**F2. Correction.** "nahi, 300 tha" or "amount 300" changes the pending entry before it's saved.

**F3. Daily summary.** "aaj ka hisaab" reads rides, fuel total, app earnings, tips, cash received, earnings and net.

**F4. Weekly and monthly summary.** "is hafte ka hisaab" and "is mahine ka hisaab", same fields.

**F5. Undo.** "last entry hatao" deletes the most recent saved entry after a spoken confirmation.

**F6. Text fallback.** When voice isn't supported or recognition keeps failing, a large text field accepts the same phrases.

### Definitions

- Earnings = app earnings + tips + cash received.
- Net = earnings minus fuel.
- App earnings are entered as trips (the fare for a trip counts as app earnings).

## 7. Voice flow

1. Rider taps the mic and speaks, for example "Airport se Koramangala, 340."
2. App parses the speech into one entry: type, amount, note.
3. App reads back one short sentence in the rider's language and shows Yes and No.
4. Yes saves the entry. No discards it. A spoken correction edits the amount and reads back again.
5. Summary commands read the totals aloud and show them in large text.

## 8. Failure states

| Situation | Behaviour |
|---|---|
| No speech detected | Say "Phir se bolo" and save nothing. |
| Low-confidence or misheard input | Ask once to repeat. Then offer the text field. Never guess an amount. |
| Unclear type (only a number) | Ask "Trip, petrol, tip ya cash?" |
| Two entries in one sentence | Split into two entries and confirm each. |
| Browser has no speech support | Show the text field and say so. |
| Odia or Telugu not recognised | Show the text field with a prompt in that language. |
| Delete with nothing saved | Say there is no entry to delete. |
| Amount of zero or negative | Reject and ask again. |

## 9. Data model

**Entry**
- id (string)
- type (trip | fuel | tip | cash)
- amount (integer, whole rupees, must be greater than 0)
- note (string, optional)
- created_at (ISO timestamp)
- local_date (YYYY-MM-DD, used for daily totals)

No personal identifiers are stored beyond the name the rider enters.

## 10. Success criteria

- All six voice commands work on a phone browser in Chrome.
- Totals match the saved entries exactly.
- A noisy or misheard input never saves a wrong amount.
- The app starts with `docker compose up` and shows its main screen with no keys set.
- A 3-minute demo video shows a live voice entry, a read-back, and the daily summary.

## 11. Metrics for a future pilot

- Share of riders who log at least 5 entries in a typical week (target 60% by week 4).
- Share of riders who can state their weekly net without checking an app or statement (target 70%).

## 12. Risks and open questions

- **Recognition quality in noise and for Odia and Telugu.** Mitigation: text fallback and read-back confirmation.
- **Browser speech support varies.** Chrome is the target. Other browsers use the text fallback.
- **Self-reported data.** Totals won't match platform payouts until a later version connects to them.
- **Traffic safety and phone-use laws** vary by state. The app is designed for eyes-free use, but this isn't a legal claim.
- **Open:** exact fare field behaviour for trips with a tip added later.
