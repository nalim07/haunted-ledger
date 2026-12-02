---
inclusion: always
---

# Haunted Ledger: Product Guide

Haunted Ledger is a personal finance and subscription tracker for the Kiroween 2026 Hackathon (Costume Contest). It is a normal budgeting tool dressed as a haunted house. The costume must never get in the way of the money.

## Theme

- Dark gothic. Obsidian background `#09090b`.
- Phantom purple `#7e22ce` for the "uneasy" state, primary actions, and ghosts.
- Ectoplasm green `#10b981` for "calm", success, and "paid" actions.
- Blood crimson `#e11d48` for danger: overdue, over budget, Possessed, cancel.
- Headings use Cinzel (`font-gothic`). Body text uses Geist.
- Atmosphere comes from glow, fog, floating ghosts, and flicker. Keep it behind the content (`aria-hidden`, `pointer-events-none`).

## Terminology

Use these words in the UI. Keep real finance words nearby so meaning is never lost.

| Term | Meaning |
| --- | --- |
| Cursed Vault | Dashboard and budget health |
| Haunting Level | Calm, Uneasy, Possessed. Based on spending vs. budget |
| Spectral Bill | A bill due within 5 days, overdue, or pushing the user over budget |
| Lurking in the Shadows | Bills that are not yet spectral |
| Exorcise | Mark a bill as paid |
| Cancel / sever | Cancel a subscription |
| Banished | A paid bill, in the Graveyard |
| Severed | A cancelled subscription, in the Graveyard |
| Graveyard Ledger | History of banished bills |
| Conjure / Summon a Bill | Add a bill |
| Summon Demo Data | Load sample data |
| Reset Vault | Erase everything |

Do not rename "Exorcise". Do not call the history anything but the Graveyard Ledger.

## UX rules

1. **Clarity first.** Every spooky label must sit next to, or be obvious from, the real value. Amounts, dates, and categories are always shown plainly.
2. **Microcopy.** Short, dry, a little playful. One line, no puns stacked on puns. Errors say what is wrong: "The cost must be greater than zero."
3. **Haunting Level thresholds.** Calm below 60% of budget, Uneasy from 60%, Possessed from 90%. Do not change these without updating the spec and the design doc.
4. **Level is never color only.** Pair color with a text label and the meter value.
5. **Destructive actions need a second click.** "Summon Demo Data" (when it would replace data) and "Reset Vault" use the two-step armed pattern with a 4 second timeout.
6. **The demo must work on any date.** Demo due dates are relative to today and stay within the current month. The demo opens in Possessed so the judge sees the meter fall as they exorcise.
7. **Demo controls stay in the header** and are visible without scrolling on mobile.
8. **Exorcism is the reward moment.** It gets the strongest animation in the app (blur, rise, particles). Nothing else should compete with it.
9. **Respect motion preferences.** Reduced motion means no looping animation, no embers, no levitation or tilt, and an instant banish.
    - **Sound is optional.** Effects are synthesized, muted by default, and toggled in the header. Reduced motion drops the whooshes, wail, creak, and heartbeat.
10. **Currency defaults to USD and can be any ISO 4217 code.** Always format through `formatMoney(n, currency)`. Never hard-code `$`. Changing currency never converts stored numbers. Demo data is always USD.
11. **Privacy note.** The footer states that data stays in the browser's LocalStorage. Keep that true: no network calls with user data.

## Accessibility baseline

Skip link, labeled fields, `role="alert"` for form errors, `role="meter"` for the Haunting Level, a polite live region for banish announcements, visible focus rings, `aria-label`s that include the bill name, decorative icons `aria-hidden`.
