# Design: Haunted Ledger

## Overview

Haunted Ledger is a single-page, client-side app. There is no backend. The Next.js page is a thin server component that renders one client component tree. All state lives in the browser's LocalStorage.

## Architecture

The app is a static Next.js shell that renders one client component tree. `useLedger` is the only module that reads or writes state, and it persists through `useLocalStorage`. Pure logic lives in `src/lib/`.

### Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16.4 (App Router, Turbopack), React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 (`@import "tailwindcss"` and `@theme inline` tokens in `globals.css`) |
| Animation | Framer Motion (card entry and layout, banish animation, particles, meter) plus CSS keyframes (fog, ghost drift, flicker) |
| Icons | Lucide React |
| Fonts | `next/font/google`: Geist, Geist Mono, Cinzel (headings) |
| Persistence | `window.localStorage` through `useSyncExternalStore` |

Palette (defined as theme tokens): obsidian `#09090b`, phantom purple `#7e22ce`, ectoplasm green `#10b981`, blood crimson `#e11d48`.

### Next.js 16 notes

- `next.config.ts` enables `cacheComponents` and `partialPrefetching`, so the route is prerendered as a static shell.
- `src/app/page.tsx` is a server component that renders `<HauntedLedgerApp />`. It reads no runtime data, so the route stays static.
- Every file that uses state, effects, LocalStorage, or Framer Motion starts with `"use client"`.
- `src/app/layout.tsx` uses the generated `LayoutProps<"/">` type.
- LocalStorage is not available on the server. `useLocalStorage` returns `null` as the server snapshot, so the server HTML and the first client render both show the "Opening the crypt doors…" placeholder. After hydration the real ledger renders. This avoids hydration mismatches and needs no `useEffect` flash workaround.

### Directory layout

```
src/
  app/
    layout.tsx            fonts, metadata, <html>/<body>
    page.tsx              server component -> HauntedLedgerApp
    globals.css           theme tokens, keyframes, reduced-motion rules
  components/
    HauntedLedgerApp.tsx  composition root, live-region notice
    Header.tsx            title, Summon Demo Data, Reset Vault
    Atmosphere.tsx        level-tinted glow, fog, drifting ghosts (decorative)
    CursedVault.tsx       budget input, stats, meter
    HauntingMeter.tsx     role="meter" bar with thresholds
    BillSections.tsx      "Spectral Bills" and "Lurking in the Shadows" lists
    SpectralBillCard.tsx  one card, Exorcise / Cancel, banish animation
    ExorcismBurst.tsx     particle burst
    AddBillForm.tsx       "Conjure a Bill" form and validation
    GraveyardLedger.tsx   history list and summary
    CategoryIcon.tsx      category -> Lucide icon
  hooks/
    useLocalStorage.ts    generic external-store hook
    useLedger.ts          ledger state, actions, derived analysis
    useArmedAction.ts     two-step confirmation for destructive buttons
  lib/
    types.ts              Bill, GraveEntry, LedgerState, constants
    ledger.ts             analyze(), levelFor(), nextDueDate()
    dates.ts              local-calendar date helpers
    demo.ts               buildDemoLedger(), newId()
    haunt.ts              per-level labels and Tailwind classes
    money.ts              USD formatter
```

## Components and Interfaces

### Component hierarchy

```
RootLayout
└─ Home (server)
   └─ HauntedLedgerApp (client)
      ├─ Atmosphere
      ├─ Header
      ├─ main
      │  ├─ CursedVault
      │  │  └─ HauntingMeter
      │  ├─ BillSections
      │  │  └─ SpectralBillCard (many)
      │  │     └─ ExorcismBurst (while banishing)
      │  ├─ AddBillForm
      │  └─ GraveyardLedger
      └─ live region (sr-only)
```

`HauntedLedgerApp` calls `useLedger()` once and passes data and callbacks down as props. Pure presentation components receive plain values. Only `useLedger` touches storage.

### Interfaces

| Module | Signature | Purpose |
| --- | --- | --- |
| `useLedger()` | returns `{ state, analysis, today, isEmpty, setBudget, addBill, exorcise, summonDemo, resetVault }` | Ledger state, actions, and derived analysis. `state` and `analysis` are `null` until hydrated |
| `useLocalStorage<T>(key, default, parse)` | returns `[value \| null, setValue]` | External-store hook with a `null` server snapshot |
| `useArmedAction(action, ms = 4000)` | two-step confirmation | Arms on first click, runs on second, disarms after `ms` |
| `analyze(bills, budget, today)` | returns `Analysis` | Annotates Bills and computes `outstanding`, `remaining`, `overBy`, `ratio`, `level`, `spectral`, `lurking` |
| `levelFor(ratio)` | returns `HauntLevel` | Maps a ratio to Calm, Uneasy, or Possessed |
| `nextDueDate(due, today)` | returns `string` | Next monthly occurrence after `today` |
| `buildDemoLedger(today)` | returns `LedgerState` | Demo vault relative to `today` |
| `formatMoney(n)` | returns `string` | USD formatting |

## Data Models

Key: `haunted-ledger:v1`. Value: one JSON object.

```ts
interface LedgerState {
  budget: number;          // >= 0, default 1000
  bills: Bill[];
  graveyard: GraveEntry[]; // newest first, max 200
}

interface Bill {
  id: string;              // crypto.randomUUID() with a fallback
  name: string;            // 1..60 chars
  amount: number;          // >= 0, 2 decimals
  category: "Streaming" | "Cloud" | "Fitness" | "Utilities" | "Housing" | "Food" | "Software" | "Other";
  dueDate: string;         // "YYYY-MM-DD", local calendar date
  kind: "subscription" | "one-time";
}

interface GraveEntry {
  id: string;
  name: string;
  amount: number;
  category: Category;
  kind: "subscription" | "one-time";
  outcome: "paid" | "cancelled";
  banishedAt: string;      // ISO timestamp
}
```

Dates are stored as plain `YYYY-MM-DD` strings and parsed as local dates, so a bill due on the 15th stays on the 15th in every time zone. They compare correctly as strings.

`parseLedger` in `useLedger.ts` validates every field when reading. It drops invalid entries, and it falls back to the empty vault if the root value is not an object. The `v1` suffix leaves room for a future migration.

### `useLocalStorage` behavior

- Built on `useSyncExternalStore`. The server snapshot is `null`.
- A per-key cache keyed by the raw string keeps the snapshot reference stable, which `useSyncExternalStore` requires.
- Writes go to `localStorage`, update the cache, and notify in-tab subscribers. The `storage` event keeps other tabs in sync.
- Reads and writes are wrapped in `try/catch`. If storage is blocked or full, state stays in memory.
- The updater reads the latest value at call time, so rapid actions do not overwrite each other.

## Haunting Level calculation

Implemented in `src/lib/ledger.ts` as `analyze(bills, budget, today)`.

1. `monthEnd` is the last day of `today`'s month.
2. Sort Bills by `dueDate`, then by `amount` ascending.
3. Walk the sorted list. For each Bill:
   - `daysUntil = dueDate - today` in whole days (negative when overdue).
   - `inMonth = dueDate <= monthEnd`. Overdue Bills are in the month.
   - If `inMonth`, add the amount to a running total. `overBudget = running > budget`.
   - `dueSoon = daysUntil <= 5`.
   - `spectral = dueSoon || overBudget`.
4. `outstanding` is the final running total, rounded to cents.
5. `remaining = max(0, budget - outstanding)` and `overBy = max(0, outstanding - budget)`.
6. `ratio = outstanding / budget`. If `budget <= 0`, the ratio is `Infinity` when `outstanding > 0` and `0` otherwise.
7. `levelFor(ratio)`:

| Ratio | Level |
| --- | --- |
| `< 0.60` | Calm |
| `0.60` to `< 0.90` | Uneasy |
| `>= 0.90` | Possessed |

The thresholds are the constants `UNEASY_AT` and `POSSESSED_AT`. `HauntingMeter` draws tick marks from the same constants.

### Why exorcising lowers the level

Exorcising removes the Bill from the running total. A paid recurring Bill gets its due date moved to the next monthly occurrence after today (`nextDueDate`). In the normal case this is next month, which is after `monthEnd`, so the Bill stops counting and the ratio falls. If a subscription was overdue by more than a month, its next occurrence can still fall later in the current month and keep counting. Spectral Bills later in the due-date order can lose their over-budget flag as the running total shrinks.

## Exorcism flow

1. The user clicks "Exorcise" or "Cancel" on `SpectralBillCard`.
2. The card sets `banishing` and plays a Framer Motion exit (opacity 0, scale 0.55, y -60, rotate 7, blur 10px) for 850 ms. `ExorcismBurst` renders 18 particles. With reduced motion, the card skips this and calls the action immediately.
3. After 850 ms the card calls `onExorcise(id, outcome)`. `useLedger.exorcise` updates state in one write: it appends a `GraveEntry`, then either removes the Bill or, for a paid subscription, advances its due date.
4. `analyze` re-runs through `useMemo`, so the meter, stats, and sections update. `HauntedLedgerApp` sets the live-region message.
5. `AnimatePresence` and `layout` animate the remaining cards into place.

Pending timers are cleared when a card unmounts.

## Demo data

`buildDemoLedger(today)` returns a $1,200 budget, 10 Bills, and 3 Graveyard entries. Each due date is `today + offset`, clamped to `monthEnd`. One Bill is 2 days overdue. The total is about $1,140, which is 95% of the budget, so the demo opens in Possessed and drops through Uneasy as the user exorcises Bills.

## Atmosphere and styling

- `Atmosphere` stacks three gradient layers, one per level, and cross-fades their opacity. It also draws a drifting fog layer, four faint floating ghosts, and a vignette. The layer is `aria-hidden` and `pointer-events-none`.
- `CursedVault` sets its border and glow color from `HAUNT[level]` in `lib/haunt.ts`.
- `globals.css` defines the theme tokens, the keyframes, and a `prefers-reduced-motion` block that turns the CSS animations off.
- `MotionConfig reducedMotion="user"` makes Framer Motion respect the same setting.

## Error handling

| Case | Behavior |
| --- | --- |
| Form validation fails | Error text in a `role="alert"` region, no state change |
| Corrupt or foreign data in LocalStorage | Invalid entries dropped, or empty vault |
| LocalStorage blocked or full | In-memory state, no exception |
| Budget input empty or negative | Not saved, the last valid budget stays |
| Destructive button clicked once | Button shows a confirmation label for 4 seconds |

## Correctness Properties

### Property 1: Level thresholds

For any ratio `r`, `levelFor(r)` is Calm when `r < 0.60`, Uneasy when `0.60 <= r < 0.90`, and Possessed when `r >= 0.90`.

**Validates: Requirements 1.4, 1.5**

### Property 2: Totals add up

`outstanding` equals the sum, rounded to cents, of the amounts of Bills with `dueDate <= monthEnd`. `remaining` and `overBy` are never negative, and at most one of them is positive.

**Validates: Requirements 1.2, 1.3, 2.11**

### Property 3: Partition

Every Bill appears in exactly one of `spectral` and `lurking`. A Bill is spectral if and only if it is due within 5 days, overdue, or over budget in the running total.

**Validates: Requirements 2.5, 2.7**

### Property 4: Exorcise never raises the level

Exorcising a Bill never increases `outstanding`, except when an overdue subscription's next due date still falls within the current month.

**Validates: Requirements 3.5, 3.6, 3.7**

### Property 5: Exorcise records history

Each exorcism adds exactly one `GraveEntry` at the front of the Graveyard. The Graveyard never exceeds 200 entries.

**Validates: Requirements 3.4, 4.1, 4.4**

### Property 6: Rapid actions compose

Updates use the latest state, so two quick actions both apply.

**Validates: Requirements 3.7, 6.1**

### Property 7: Parsing is total

`parseLedger` returns a valid `LedgerState` for any input, including non-objects and entries with bad fields. It never throws.

**Validates: Requirements 6.3, 6.4, 6.5**

### Property 8: Date round trip

`parseISODate(toISODate(d))` returns the same local calendar day, in any time zone.

**Validates: Requirements 2.5, 3.6**

### Property 9: Demo opens Possessed

For any `today`, `buildDemoLedger(today)` yields a ratio of at least 0.90, and every due date is on or before `monthEnd`.

**Validates: Requirements 5.3, 5.4**

### Property 10: Privacy

No network request carries user data.

**Validates: Requirements 6.1**

## Testing Strategy

No automated tests exist yet. The plan is:

- **Unit tests** (Vitest) for the pure modules in `src/lib/`: `ledger.ts`, `dates.ts`, `demo.ts`, and `money.ts`. Cover threshold edges (0.59, 0.60, 0.89, 0.90), a zero budget, overdue Bills, month-end clamping, and leap-year and December rollovers in `nextDueDate`.
- **Property-based tests** (fast-check) for properties 1 to 3, 7, 8, and 9, using generated Bills, budgets, and dates.
- **Hook tests** for `useLedger` and `useLocalStorage` with a mocked `localStorage`: blocked storage, corrupt JSON, wrong shape, and the 200-entry cap.
- **Manual checks** for each UI change: keyboard-only use, visible focus, screen reader announcement on exorcise, reduced motion (instant banish, no looping animation), and no horizontal scroll at 320px.
- **Required commands** before a change is done: `npx tsc --noEmit` and `npm run lint`. Add `npm run build` for config, layout, or routing changes.

## Limitations

- Dates use the browser's local time zone.
- A recurring Bill that is paid reappears only in the month it falls due again.
- Single currency (USD).
- No automated tests are included yet. `lib/ledger.ts` and `lib/dates.ts` are pure functions and are the first candidates.
