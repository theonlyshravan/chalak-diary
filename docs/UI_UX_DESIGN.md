# Chalak Diary: UI and UX Design Brief

Status: v1, ready for the UI agent (T3). Source: docs/PRD.md. Every choice below is made for this product's users, a tired rider on a bike mount, in sunlight, at a red light, often on a low-end Android phone.

## 1. Design principles

1. **One thing per screen.** A rider glances, speaks, and looks back at the road. Each screen has one primary action, and the mic is always the primary action on Home.
2. **Hear it, then see it.** Every saved number is read back aloud before it is saved, and shown on screen in large text at the same moment. The screen confirms what the voice already said, and never asks the rider to read a paragraph.
3. **Never guess money.** A wrong amount is worse than no entry. Any uncertain input stops at a confirmation card with a Yes and a No. Nothing is saved without an explicit Yes.

## 2. Visual direction

**Mood:** a khata, the handwritten cash ledger that shops across India have used for generations, rebuilt for a phone. Plain, legible, and trustworthy, with the calm of a page of numbers a person can actually read in bright light.

**Why this direction:** the user's core problem is confusion about money. The design should feel like a ledger that adds up correctly, not a fintech dashboard or a game.

**References to follow:** the layout discipline of a bus timetable (big numbers, clear rows), the contrast of road signage, and the plain labels of a ration card.

**What to avoid:**
- Cream or beige backgrounds with serif display type. This is the most common generated look.
- Terracotta or clay accents. They're a generated-design cliché.
- Saffron-and-green flag colours, which read as political and are not a brand choice.
- Gradients, glow, and decorative blobs. They reduce contrast in sunlight.
- Card grids of identical rounded boxes. Structure here comes from rows and dividers.
- Tracked-out all-caps eyebrow labels, arrows on buttons, dot-separated meta text, and monospace labels.

## 3. Design tokens

### Colour

| Token | Hex | Use | Contrast (checked against) |
|---|---|---|---|
| `ink` | #0E1B1A | Body text, numbers | 16.4:1 on `paper` |
| `paper` | #F4F6F5 | App background | Base |
| `muted` | #4B5563 | Secondary text, timestamps | 7.0:1 on `paper` |
| `khata` | #0B5C4E | Primary button, net total, mic idle | 7.9:1 with white text |
| `bolo` | #E0A100 | Mic while listening. Ring and icon only. | 5.6:1 with `ink` text on it |
| `earn` | #15803D | Positive amounts (earnings, cash) | 5.0:1 with white text |
| `spend` | #B91C1C | Negative amounts (fuel), delete, errors | 6.5:1 with white text |
| `line` | #D5DBD9 | Dividers, input borders | Decorative only |

Why these: `khata` is a deep green-teal. It reads as money that is kept, not spent, and it holds contrast in direct sun. `bolo` amber is the only warm colour, used only for the listening state, so a rider can tell at a glance that the mic is open. Amber is never used as text on light backgrounds because it fails contrast there.

### Type

**Family:** Noto Sans (400, 600, 700). One family only.

**Why:** Noto Sans has full coverage of Devanagari, Odia and Telugu in the same family. Mixing languages in one line, as riders do ("Airport se 340 mila"), renders with one consistent set of metrics. Most fonts fall back to a different system font for Odia and Telugu, and the result looks broken.

**Figures:** use tabular numerals for all amounts, so columns of rupee values line up.

| Role | Size / line height | Weight |
|---|---|---|
| Net total (Home) | 56 / 60 | 700 |
| Screen total | 40 / 44 | 700 |
| Row amount | 22 / 28 | 600 |
| Title | 22 / 28 | 600 |
| Body and read-back | 18 / 26 | 400 |
| Label and helper | 16 / 22 | 400 |
| Minimum on any screen | 16 | 400 |

Body line length stays under 60 characters. Nothing on screen is smaller than 16 px.

### Spacing (4 px base)

4, 8, 12, 16, 24, 32, 48. Rows are 64 px minimum. Screen edge padding is 16 px on phones and 24 px on tablets.

### Radius

Buttons and inputs 12 px. Confirmation sheet top corners 24 px. Mic 50 percent (circle). Rows have no radius; they're separated by `line` dividers.

### Shadow

One shadow only, used on the confirmation sheet: 0 -4 px 24 px rgba(14, 27, 26, 0.12). Nothing else has a shadow.

## 4. Screen inventory

| # | Screen | Purpose | Shown when |
|---|---|---|---|
| S1 | Name | Ask for a first name, nothing else | First launch only |
| S2 | Home | The mic, today's net, the last spoken line | Every session |
| S3 | Confirm sheet | Read back one entry, Yes or No | After every spoken entry |
| S4 | Totals | Today, this week, this month, as a segmented control | "aaj ka hisaab" or the Totals tab |
| S5 | Entries | Today's entries, each with delete | Tab from Home |
| S6 | Text input | Same commands as the mic, typed | Speech unsupported, or two failed recognitions |
| S7 | Settings | Language, read-aloud on or off, clear all data | Tab from Home |

Navigation: a bottom bar with three items, Home, Totals, Entries. Settings is opened from the gear icon on Home and has no bottom-bar item.

## 5. User flows

**Log a trip (core).**
1. Rider taps the mic on S2. The mic turns amber and the label reads "Bol rahe ho" (listening).
2. Rider says "Airport se Koramangala, 340."
3. The mic returns to khata green, and S3 slides up: "Trip, 340 rupees. Airport se Koramangala. Sahi hai?"
4. The same sentence is read aloud.
5. Rider says "haan" or taps Yes. The entry saves and S3 closes. Home shows "Save ho gaya, 340" for 3 seconds.

**Correct an amount.**
1. On S3, rider says "nahi, 300 tha."
2. S3 updates to 300 and reads the new line aloud. Yes or No is required again.

**Reject an entry.** Rider says "nahi" or taps No. Nothing is saved, and S3 closes.

**Hear the day's total.** Rider says "aaj ka hisaab." The totals are read aloud in this order: rides, fuel, app earnings, tips, cash, net. S4 opens with the same figures on screen.

**Undo.** Rider says "last entry hatao." A confirm line reads "Last entry, 340 trip, hatana hai?" Yes deletes it. The rider can also delete from S5.

**Text fallback.** When speech fails twice, S6 opens with the same prompt in text. The same confirm sheet appears before saving.

## 6. Per-screen layout

**S2 Home** (one column, top to bottom):
- Top bar: app name at left, gear icon at right. The name is plain text.
- Net today: label "Aaj ka net" in 16 px muted, then the amount in 56 px ink. Negative net uses `spend`.
- Totals strip: three figures in one row with dividers. Earnings, Fuel, Tips. Rows, not cards.
- Last spoken line: 18 px, muted, one line, for example "Save ho gaya, 340 trip".
- Primary action: the mic, 120 px circle, centred in the lower half of the screen so the thumb reaches it on a phone mounted at the handlebar.
- Under the mic: a 16 px text button, "Likh kar dalo" (type instead), which opens S6.

**S3 Confirm sheet:** slides up from the bottom and covers 45 percent of the screen. Top: the entry in 40 px amount and 22 px type. Middle: the read-back sentence in 18 px. Bottom: two buttons side by side, "Haan, save karo" in khata and "Nahi" as an outline button. Both are 56 px tall and full width of their half.

**S4 Totals:** segmented control at top with three segments, "Aaj", "Is hafte", "Is mahine". Below it, the net in 56 px, then rows of label and amount, each 64 px tall with a divider.

**S5 Entries:** rows grouped by time, newest first. Each row: type word and time in 16 px muted at left, amount in 22 px at right, and a trash icon button at the far right (48 px touch target). Delete asks "Delete this entry?" with Yes and No. Nothing is deleted on a single tap.

**S7 Settings:** a plain list. Language (Hindi, English, Odia, Telugu, Hinglish). Read aloud on or off. Clear all data, which asks twice before running.

## 7. Component library

| Component | Variants | States |
|---|---|---|
| MicButton | Idle, Listening, Processing | Default, pressed, disabled (no mic permission) |
| ReadBackSheet | Pending, Updated | Hidden, open, updating |
| Segmented | 3 segments | Selected, unselected |
| TotalRow | Positive, Negative, Neutral | Default |
| EntryRow | Trip, Fuel, Tip, Cash | Default, deleting |
| Button | Primary (khata), Secondary (outline), Danger (spend) | Default, pressed, disabled, focused |
| TextInput | Single line | Empty, typing, error |
| StatusLine | Info, Success, Error | Visible for 3 seconds, then hidden |
| ModeChip | Voice, Text | Active, inactive |

## 8. States

| Screen | Empty | Loading | Error | Success | Offline |
|---|---|---|---|---|---|
| S2 Home | "Abhi koi entry nahi. Mic dabao aur bolo: Airport se 340." | None (local data loads instantly) | "Mic nahi chal raha. Likh kar dalo." | "Save ho gaya, 340" for 3 s | Full function, since data is local. Speech may fail; then offer text. |
| S3 Confirm | Not applicable | "Samajh rahe hain..." | "Samajh nahi aaya. Phir se bolo." | Sheet closes | Same as Home |
| S4 Totals | "Is period mein koi entry nahi." | Not applicable | Not applicable | Not applicable | Full function |
| S5 Entries | "Aaj koi entry nahi." | Not applicable | "Entry hatana nahi hua. Phir se try karo." | "Entry hata di" | Full function |
| S6 Text | Empty field with the example text in muted | Not applicable | "Amount samajh nahi aaya. Number likho, jaise 340." | Sheet closes | Full function |

Error copy states what happened and what to do. It does not apologise or blame the rider.

## 9. Responsive behaviour

- **Phone, 360 to 430 px wide (primary):** the layout above. Mic 120 px. Minimum touch target 56 px.
- **Small phone, 320 px:** the totals strip wraps to two rows. Nothing is hidden.
- **Tablet, 600 to 900 px:** one column, centred, maximum width 520 px. The mic stays 120 px.
- **Desktop, 1024 px and up:** the same one column at maximum width 560 px. Do not add a sidebar or a split view. The app is a phone tool, and a wide layout would hide the mic in the wrong place when a judge tests it on a laptop.
- **Landscape phone (mounted sideways):** the mic stays at the bottom, and the net and totals move above it. No horizontal scrolling.

## 10. Accessibility

**Contrast.** All text pairs in the colour table meet WCAG 2.2 AA (4.5:1 for normal text, 3:1 for large text and non-text controls). The mic's amber ring is 3:1 against `paper`.

**Touch targets.** 56 px for all primary controls, 48 px for icon buttons. Both exceed the 24 px WCAG 2.2 minimum.

**Focus order.** Home: mic, text-input link, totals strip, bottom bar, settings. Sheet: Yes, No, read-back text. Focus moves into the sheet when it opens and returns to the mic when it closes.

**Keyboard.** Space or Enter on the mic starts and stops listening. On the sheet, Y confirms, N rejects, Escape cancels. Focus is always visible as a 3 px `khata` outline with 2 px offset.

**Screen readers.**
- The mic has `aria-pressed` and a label that changes with its state ("Bolo", "Sun raha hoon").
- The sheet is `role="dialog"` with `aria-modal="true"` and a title that names the entry.
- The read-back line and the save confirmation sit in one `aria-live="polite"` region. Spoken output is never the only channel. The same words appear on screen.

**Motion.** Respect `prefers-reduced-motion`: the sheet appears instantly, and the mic pulse stops. There is one motion only, the sheet's slide-up, which shows what changed.

**Text size.** The layout must reflow without horizontal scrolling at 200 percent text zoom.

**Colour.** No meaning is carried by colour alone. Negative amounts also have a minus sign, and deletions say "Delete" in words.

## 11. Self-critique (design-critique pass)

- **Rejected:** a gradient hero with a big number and a small label. It's the default for dashboards. The net figure stands alone instead, with no decoration.
- **Rejected:** cards for each total. Rows with dividers are easier to scan in bright light and cost fewer pixels on low-end phones.
- **Rejected:** a sidebar on desktop. It would move the mic out of the thumb zone on phones and confuse the demo.
- **Kept:** the amber listening state. It's the one warm colour, and it carries a real signal.
- **Kept:** the read-back on screen as well as aloud. A rider with a noisy road can read it, and a rider with low vision can hear it.
