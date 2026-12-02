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
    Header.tsx            title, Summon Demo Data, Reset Vault, sound toggle
    Atmosphere.tsx        spotlight, mist, Possessed vignette, ghosts, film grain (decorative)
    CornerOrnaments.tsx   gothic SVG corner brackets for the vault panel
    SpiritIcon.tsx        four SVG spirit moods for bill cards
    CursedVault.tsx       currency selector, budget input, stats, meter
    CurrencySelect.tsx    popular currencies plus any ISO 4217 code
    HauntingMeter.tsx     role="meter" bar with thresholds
    BillSections.tsx      "Spectral Bills" and "Lurking in the Shadows" lists
    SpectralBillCard.tsx  one card, Exorcise / Cancel, banish animation
    ExorcismBurst.tsx     mystic shield, soul wisps, sparks
    AddBillForm.tsx       "Conjure a Bill" section
    BillForm.tsx          fields, validation and layout shared by the add and edit forms
    GraveyardLedger.tsx   history as engraved tombstones, plus summary
    CategoryIcon.tsx      category -> Lucide icon
  hooks/
    useLocalStorage.ts    generic external-store hook
    useLedger.ts          ledger state, actions, derived analysis
    useSoundFx.ts         Web Audio sound effects, mute preference
    useArmedAction.ts     two-step confirmation for destructive buttons
  lib/
    types.ts              Bill, GraveEntry, LedgerState, constants
    ledger.ts             analyze(), levelFor(), nextDueDate()
    dates.ts              local-calendar date helpers
    demo.ts               buildDemoLedger(), newId()
    haunt.ts              per-level labels and Tailwind classes
    money.ts              currency validation, precision, formatMoney()
    hash.ts               hash01(): stable per-card animation timing
    billInput.ts          bill form validation (rounds to currency precision)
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
      │  │  ├─ CurrencySelect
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
| `useLedger()` | returns `{ state, analysis, today, isEmpty, setBudget, setCurrency, addBill, exorcise, summonDemo, resetVault }` | Ledger state, actions, and derived analysis. `state` and `analysis` are `null` until hydrated |
| `useLocalStorage<T>(key, default, parse)` | returns `[value \| null, setValue]` | External-store hook with a `null` server snapshot |
| `useArmedAction(action, ms = 4000)` | two-step confirmation | Arms on first click, runs on second, disarms after `ms` |
| `analyze(bills, budget, today)` | returns `Analysis` | Annotates Bills and computes `outstanding`, `remaining`, `overBy`, `ratio`, `level`, `spectral`, `lurking` |
| `levelFor(ratio)` | returns `HauntLevel` | Maps a ratio to Calm, Uneasy, or Possessed |
| `nextDueDate(due, today)` | returns `string` | Next monthly occurrence after `today` |
| `buildDemoLedger(today)` | returns `LedgerState` | Demo vault relative to `today` |
| `formatMoney(n, currency = "USD")` | returns `string` | `Intl.NumberFormat` formatting for an ISO 4217 code |
| `isValidCurrencyCode(code)` | returns `boolean` | True for an uppercase 3-letter code the runtime recognizes |
| `normalizeCurrency(input)` | returns `string` | Trims and uppercases, returns `USD` for anything invalid |
| `moneyDigits(currency)` / `moneyStep(currency)` / `roundMoney(n, currency)` | precision helpers | Decimal places, the input `step`, and rounding |

## Data Models

Key: `haunted-ledger:v1`. Value: one JSON object.

```ts
interface LedgerState {
  currency: string;        // ISO 4217 code, default "USD"
  budget: number;          // >= 0, default 1000
  bills: Bill[];
  graveyard: GraveEntry[]; // newest first, max 200
}

interface Bill {
  id: string;              // crypto.randomUUID() with a fallback
  name: string;            // 1..60 chars
  amount: number;          // >= 0, plain number in the ledger currency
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

`currency` was added to the `v1` shape after the first release. The change is backward compatible, so the key stays `haunted-ledger:v1`: `parseLedger` runs `normalizeCurrency` on the stored value, and a ledger saved before currencies existed loads as `USD` with all its Bills intact. Older code that reads a newer ledger ignores the extra field.

### `useLocalStorage` behavior

- Built on `useSyncExternalStore`. The server snapshot is `null`.
- A per-key cache keyed by the raw string keeps the snapshot reference stable, which `useSyncExternalStore` requires.
- Writes go to `localStorage`, update the cache, and notify in-tab subscribers. The `storage` event keeps other tabs in sync.
- Reads and writes are wrapped in `try/catch`. If storage is blocked or full, state stays in memory.
- The updater reads the latest value at call time, so rapid actions do not overwrite each other.

## Currency handling

The ledger holds one Currency Code. Amounts are plain numbers in that currency. They are never converted, so switching currency only changes how numbers are drawn.

### `src/lib/money.ts`

- `POPULAR_CURRENCIES` lists the 17 codes shown in the selector.
- `isValidCurrencyCode(code)` requires `^[A-Z]{3}$` and then checks the code against `Intl.supportedValuesOf("currency")`. On an engine without that function it falls back to constructing an `Intl.NumberFormat`. `Intl.NumberFormat` alone is not enough, because it accepts any well-formed 3-letter code such as `ABC`.
- `moneyDigits(currency)` returns 0 for IDR, JPY, KRW, and VND. These are forced, because ICU data lists IDR with 2 digits. Every other currency uses the digits that `Intl` reports (2 for USD and EUR, 3 for KWD).
- `moneyStep(currency)` returns `"1"` for 0 digits and `"0.01"` for 2 digits. `roundMoney` rounds to the same precision.
- `formatMoney(n, currency)` uses the `en-US` locale with the currency's own digits. Formatters are cached per code. An invalid code is replaced with `USD`, so formatting never throws.
- `currencySymbol(currency)` reads the currency part from `formatToParts`. It is shown beside the budget field.

The `en-US` locale keeps the output identical on every machine. It shows `$`, `€`, `£`, `¥`, and `₩` directly, and shows a code prefix where the locale has no short symbol, for example `IDR 1,235` and `SGD 1,234.50`. Codes that share a symbol stay distinguishable (`CA$`, `A$`, `MX$`).

### Selector behavior

`CurrencySelect` is a labeled `<select>` with a "Popular" group, a "Current" group (only when the stored code is not popular), and an "Other code…" option. Choosing "Other code…" shows a form with a labeled text field. The field uppercases input as typed and has `maxLength=3`. On submit, an invalid code leaves the current currency in place and shows a message in a `role="alert"` region. A valid code is saved, and the field closes.

### What changing currency does

| Item | Result |
| --- | --- |
| Stored numbers (`budget`, `amount`) | Unchanged |
| Displayed symbol and precision | Follow the new currency, for example `15.99` shows as `$15.99` in USD and `¥16` in JPY |
| Budget and amount `step`, labels, placeholder | Follow the new currency |
| New Bills | Rounded to the new currency's precision |
| Summon Demo Data | Sets the currency to USD, because the sample figures are dollar-scale |
| Reset Vault | Sets the currency back to USD |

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
2. The card sets `banishing`, calls `onBanishStart` (which plays the sound), and plays a Framer Motion exit (opacity 0, scale 0.55, y -60, rotate 7, blur 10px with a brightness flash) for 850 ms. `ExorcismBurst` renders a light flash, an expanding mystic shield (counter-rotating rings with an inscription band and sigils, a fan of nine squares that each turn their own way, a cog-ringed core, and sparks on the rim), 14 upward soul wisps, and 10 sparks, in green for paid and crimson for cancelled. With reduced motion, the card skips all of this and calls the action immediately.
3. After 850 ms the card calls `onExorcise(id, outcome)`. `useLedger.exorcise` updates state in one write: it appends a `GraveEntry`, then either removes the Bill or, for a paid subscription, advances its due date.
4. `analyze` re-runs through `useMemo`, so the meter, stats, and sections update. `HauntedLedgerApp` sets the live-region message.
5. `AnimatePresence` and `layout` animate the remaining cards into place.

Pending timers are cleared when a card unmounts.

## Demo data

`buildDemoLedger(today)` returns a 1,200 budget in `USD`, 10 Bills, and 3 Graveyard entries. Each due date is `today + offset`, clamped to `monthEnd`. One Bill is 2 days overdue. The total is about $1,140, which is 95% of the budget, so the demo opens in Possessed and drops through Uneasy as the user exorcises Bills.

## Bill form layout

`BillForm` is one grid shared by "Conjure a Bill" and the inline edit form.

| Width | Layout |
| --- | --- |
| Below 640px | 2 columns. Name, Due date, and Type take the full row. Amount and Category share a row. Buttons are full width and stacked, and an error appears above them |
| 640px and up | 6 columns. Name takes a row, then Amount, Category, and Due date on one row, then Type, then the buttons |
| 1024px and up | 12 columns. Name (3), Amount (2), Category (2), Due date (2), and Type (3) sit in one row, with the buttons below |

- Every control is 44px tall (`h-11`). Text is 16px below 640px and 14px above it.
- The Type control is a segmented control. Each option is a `<label>` around a visually hidden radio input. The checked option is purple and shows a check icon, so the state is never color only, and the focus ring comes from `has-[:focus-visible]`.
- The amount field uses `inputMode="numeric"` for zero-decimal currencies and `"decimal"` for the rest.

## Atmosphere and styling

- `Atmosphere` stacks these decorative layers, all `aria-hidden` and `pointer-events-none`:
  - Three overhead spotlights (radial pool plus a faint cone), one per level: emerald for Calm, violet for Uneasy, crimson for Possessed. They cross-fade over 1.4 s and sway slowly.
  - Two mist layers that drift at different speeds, and four faint floating ghosts.
  - A crimson edge vignette that fades in only while Possessed and pulses.
  - A film-grain overlay from an inline SVG (`feTurbulence`) at 5% opacity. It needs no network request.
- Surfaces use three utilities in `globals.css`: `glass` (frosted dark glass with a specular top edge, layered shadows, and an optional `--glow` halo, used with `backdrop-blur-md`), `stone` (tombstone texture), and `engraved` (letterpress text). Colors are set through lookup tables in `lib/haunt.ts`, never by concatenating class fragments.
- `CursedVault` is a `glass` panel with `CornerOrnaments` tinted by the level.
- `HauntingMeter` is a glass tube with a liquid gradient fill, a moving sheen, a halo, filigree end caps, and tick marks at 60% and 90%. The percentage is the largest number on the panel. While Possessed, embers rise from the fill. The `role="meter"` semantics are unchanged.
- `SpectralBillCard` shows a `SpiritIcon` mood: calm (lurking, asleep), soon (due within 5 days), overdue (furious, takes priority), and breaker (horned, pushes the total over budget). Each spectral card levitates on its own timing from `hash01(bill.id)`, and tilts up to 9 degrees toward a mouse pointer. The status is always also written in a chip.
- `GraveyardLedger` renders each entry as a stone tablet with an arched top and engraved text. New burials flash in. The first paint does not animate.
- `CursedVault` sets its border and glow color from `HAUNT[level]` in `lib/haunt.ts`.
- `globals.css` defines the theme tokens, the keyframes, and a `prefers-reduced-motion` block that turns the CSS animations off.
- `MotionConfig reducedMotion="user"` makes Framer Motion respect the same setting.

## Sound effects

`useSoundFx` synthesizes all sounds with the Web Audio API. There are no audio files.

- The sound toggle is in the header. It is muted by default. The preference is stored under its own key, `haunted-ledger:sound:v1`, through `useLocalStorage`, so the ledger schema is untouched. A missing or invalid value means muted.
- The `AudioContext` is created lazily on the first sound after a user click, which satisfies browser autoplay rules. Nothing is created while muted.
- Sounds:
  - **Exorcise**: rising whoosh, low thump, a ghostly wail (two detuned voices gliding through five pitches with wide vibrato), and an eerie three-note bell chime.
  - **Sever**: falling whoosh, a rusty creaking door (sawtooth through a sweeping resonant filter, chopped at 23 Hz), a short squeak, and a bell note.
  - **Summon**: rising shimmer, an A-minor arpeggio, and a long high bell.
  - **Conjure** (adding a Bill): a short rising breath, a low bell, and a high answer. It is the quietest effect and plays only when validation passes.
  - **Heartbeat**: three "lub-dub" pairs that quicken and strengthen. It plays when the Haunting Level climbs into Possessed from Calm or Uneasy, never on first load, and not within 2 seconds after Summon Demo Data, which has its own sound.
  - **On**: a short chime when sound is switched on.
  - A feedback delay adds the hollow tail.
- Levels are measured, not guessed: peaks stay between about 0.05 and 0.16 of full scale, so nothing clips.
- WHEN the user prefers reduced motion, the whooshes, wail, creak, thump, and heartbeat are skipped. The bell chimes and the Summon arpeggio remain.
- Every audio call is wrapped in `try/catch`. Sound never raises an error.

## Error handling

| Case | Behavior |
| --- | --- |
| Form validation fails | Error text in a `role="alert"` region, no state change |
| Corrupt or foreign data in LocalStorage | Invalid entries dropped, or empty vault |
| LocalStorage blocked or full | In-memory state, no exception |
| Budget input empty or negative | Not saved, the last valid budget stays |
| Invalid currency code typed | Current currency kept, message in a `role="alert"` region |
| Stored currency missing or invalid | `USD`, rest of the ledger kept |
| Destructive button clicked once | Button shows a confirmation label for 4 seconds |
| Web Audio unavailable or blocked | No sound, no error |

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
- No exchange rates. Changing the currency relabels the existing numbers and does not convert them. A user who switches from USD to JPY should re-enter amounts.
- No automated tests are included yet. `lib/ledger.ts` and `lib/dates.ts` are pure functions and are the first candidates.
