# Implementation Plan: Haunted Ledger

## Overview

All tasks below are complete. Requirement numbers refer to `requirements.md`.

## Tasks

### Foundation

- [x] 1. Set up the project
  - Next.js 16 App Router with TypeScript strict mode, Tailwind CSS 4, Framer Motion, Lucide React.
  - Dark gothic theme tokens (obsidian, phantom, ectoplasm, crimson) and Cinzel/Geist fonts.
  - _Requirements: all_

- [x] 2. Define the domain model (`src/lib/types.ts`)
  - `Bill`, `GraveEntry`, `LedgerState`, categories, outcomes, haunt levels.
  - _Requirements: 2, 4, 6_

- [x] 3. Add date and money helpers (`src/lib/dates.ts`, `src/lib/money.ts`)
  - Local-calendar `YYYY-MM-DD` parsing, validation, day difference, month arithmetic with end-of-month clamping.
  - USD formatter.
  - _Requirements: 2, 3_

### Persistence

- [x] 4. Build `useLocalStorage` (`src/hooks/useLocalStorage.ts`)
  - `useSyncExternalStore` with a `null` server snapshot, stable cache, cross-tab `storage` events, and `try/catch` around storage access.
  - _Requirements: 6_

- [x] 5. Build `useLedger` (`src/hooks/useLedger.ts`)
  - Field-by-field validation of stored data (`parseLedger`).
  - Actions: `setBudget`, `addBill`, `exorcise`, `summonDemo`, `resetVault`.
  - Derived `analysis` through `useMemo`. Graveyard capped at 200.
  - _Requirements: 1, 2, 3, 5, 6_

### Core logic

- [x] 6. Implement the Haunting Level calculation (`src/lib/ledger.ts`)
  - `analyze()` with due-date ordering, running total, `overBudget` and `dueSoon` flags, outstanding, remaining, overage, ratio.
  - `levelFor()` with 0.60 and 0.90 thresholds. Zero-budget handling.
  - `nextDueDate()` for paid subscriptions.
  - _Requirements: 1, 2, 3_

- [x] 7. Implement demo data (`src/lib/demo.ts`)
  - `buildDemoLedger()` with dates relative to today, clamped to the current month.
  - `newId()` with `crypto.randomUUID` and a fallback.
  - _Requirements: 5_

### Cursed Vault

- [x] 8. Build `CursedVault` and `HauntingMeter`
  - Budget input, three stat tiles, over-limit state, `role="meter"` with `aria-valuetext`, threshold ticks.
  - Level-based border, glow, and flicker.
  - _Requirements: 1, 7_

- [x] 9. Build `Atmosphere`
  - Cross-fading level glows, fog, floating ghosts, vignette. Decorative only.
  - _Requirements: 1, 7_

### Spectral Bills and Exorcism

- [x] 10. Build `AddBillForm`
  - Labeled fields, recurring/one-time radio group, validation with `role="alert"`.
  - _Requirements: 2, 7_

- [x] 11. Build `BillSections` and `SpectralBillCard`
  - Spectral vs. lurking split, floating ghost cards, due labels, over-budget chip.
  - _Requirements: 2_

- [x] 12. Build the exorcism ritual (`SpectralBillCard`, `ExorcismBurst`)
  - Exorcise (paid) and Cancel (subscription) buttons, 850 ms banish animation, 18-particle burst.
  - Disabled buttons while banishing, timer cleanup, reduced-motion bypass.
  - _Requirements: 3, 7_

### Graveyard

- [x] 13. Build `GraveyardLedger`
  - Newest-first list, "banished" / "severed" labels, totals summary, empty state, keyboard-scrollable region.
  - _Requirements: 4_

### Shell and demo controls

- [x] 14. Build `Header` and `useArmedAction`
  - Summon Demo Data and Reset Vault buttons with two-step confirmation when data exists.
  - _Requirements: 5_

- [x] 15. Compose `HauntedLedgerApp` and the page
  - Skip link, loading placeholder, empty-vault hint, live-region announcements, `MotionConfig reducedMotion="user"`, footer note.
  - _Requirements: 5, 6, 7_

### Verification

- [x] 16. Verify the build
  - `tsc --noEmit`, `eslint`, and `next build` pass.
  - _Requirements: all_

- [x] 17. Add hackathon artifacts
  - `.kiro/specs`, `.kiro/steering`, `.kiro/hooks`. Confirm `.kiro/` is not git-ignored.

### Follow-ups

- [x] 18. Unit tests for `analyze`, `levelFor`, `nextDueDate`, `addMonths`, and `parseLedger`.
- [x] 19. Manual browser pass: keyboard-only walkthrough, screen reader check, 320px layout, reduced-motion mode.
- [x] 20. Edit-bill flow and optional currency setting.
- [x] 21. Universal currency support (ISO 4217)
  - `src/lib/money.ts`: code validation, per-currency precision (0 decimals for IDR, JPY, KRW, VND), `moneyStep`, `roundMoney`, and a currency-aware `formatMoney`.
  - `currency` field on `LedgerState`, validated in `parseLedger` with a safe `USD` fallback. `setCurrency` in `useLedger`.
  - `CurrencySelect` in the Cursed Vault header with 17 popular currencies and an "Other code…" field. Budget and bill forms adapt `step`, label, and placeholder. Demo data stays in USD.
  - Unit tests in `src/lib/money.test.ts` and `src/hooks/useLedger.test.ts`.
  - _Requirements: 1, 5, 6, 8_
- [x] 22. Atmospheric visual upgrade
  - `Atmosphere` (spotlight per level, mist, Possessed vignette, grain), `glass` / `stone` / `engraved` utilities, `CornerOrnaments`.
  - Ornate `HauntingMeter` with liquid fill and embers. `SpiritIcon` moods. Staggered levitation and tilt on `SpectralBillCard`.
  - Mystic-shield `ExorcismBurst` (original SVG, no external assets). Tombstone `GraveyardLedger`.
  - _Requirements: 9_
- [x] 23. Optional synthesized sound effects
  - `useSoundFx` (Web Audio, muted by default) and a header toggle. Horror layers: ghost wail on exorcise, creaking door on sever, a short conjure sound when a bill is added, heartbeat on rising into Possessed.
  - _Requirements: 10_

## Notes

- Tasks 1 to 23 are complete.
- Requirement numbers refer to `requirements.md`.
- `src/lib/` stays pure TypeScript so tasks 18 can unit test it without a DOM.
- Task 16 (verification) must be rerun after any change to config, layout, or routing.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3", "4"] },
    { "id": 3, "tasks": ["6", "7"] },
    { "id": 4, "tasks": ["5"] },
    { "id": 5, "tasks": ["8", "9", "10", "11", "13", "14"] },
    { "id": 6, "tasks": ["12"] },
    { "id": 7, "tasks": ["15"] },
    { "id": 8, "tasks": ["16", "17"] },
    { "id": 9, "tasks": ["18", "19", "20"] },
    { "id": 10, "tasks": ["21"] },
    { "id": 11, "tasks": ["22"] },
    { "id": 12, "tasks": ["23"] }
  ]
}
```
