---
inclusion: always
---

# Haunted Ledger: Tech Guide

## Stack

- Next.js 16.4 (App Router, Turbopack) with React 19 and TypeScript strict mode.
- Tailwind CSS 4, set up in `src/app/globals.css` with `@import "tailwindcss"` and `@theme inline` tokens. There is no `tailwind.config.js`.
- Framer Motion for component animation. Lucide React for icons.
- LocalStorage only. No backend, no API routes, no external services for user data.

## Next.js 16 rules

This is not the Next.js from older docs. `AGENTS.md` requires reading the relevant guide in `node_modules/next/dist/docs/` before writing framework code. Heed deprecation notices.

- `next.config.ts` has `cacheComponents` and `partialPrefetching` on. Do not read runtime data (cookies, headers, `Date.now()`, `Math.random()`) in server components without the guidance in the docs.
- `src/app/page.tsx` and `layout.tsx` stay server components. Put interactive code in client components under `src/components/`.
- Add `"use client"` to any file that uses hooks, browser APIs, or Framer Motion.
- Use the generated `LayoutProps<"/">` type for layouts.
- Fonts come from `next/font/google`, exposed as CSS variables (`--font-geist-sans`, `--font-geist-mono`, `--font-cinzel`).

## Project layout

- `src/components/`: React components. One component per file, PascalCase file names, named exports.
- `src/hooks/`: custom hooks, `useX.ts`.
- `src/lib/`: pure TypeScript with no React and no DOM access beyond `Date`/`Intl`. Keep business logic here so it can be unit tested.
- Import with the `@/` alias (`@/lib/ledger`).

## TypeScript

- No `any`. Narrow `unknown` with type guards (see `parseLedger`).
- Export domain types from `src/lib/types.ts`. Use `as const` arrays for enums and derive the types from them.
- Use `import type` for type-only imports where it helps.
- `npx tsc --noEmit` and `npm run lint` must pass before a change is done. Run `npm run build` for changes to config, layout, or routing.

## Tailwind conventions

- Use the theme tokens (`bg-obsidian`, `text-phantom-soft`, `text-ecto`, `text-blood`, `font-gothic`) instead of raw hex values in class names. Raw hex is acceptable only in arbitrary shadows and Framer Motion values where a token is not usable.
- Mobile first. Add `sm:`, `lg:` for larger layouts. No horizontal scroll at 320px.
- Dynamic class names must be complete strings or come from a lookup table (see `lib/haunt.ts`). Never build class names by concatenating fragments.
- Custom keyframes live in `globals.css` and must be disabled in the `prefers-reduced-motion` block.
- Shared surfaces are the `glass`, `stone`, and `engraved` utilities in `globals.css`. Tint `glass` with `[--glow:...]` from the lookup table in `lib/haunt.ts`.

## Framer Motion conventions

- Wrap the app in `<MotionConfig reducedMotion="user">`.
- Use `useReducedMotion()` where behavior (not only visuals) changes, such as skipping the banish delay.
- Pass `useSoundFx` through `HauntedLedgerApp`. Web Audio code stays in hooks, never in `src/lib/`.
- Banish animation is 850 ms. Clear any `setTimeout` in an effect cleanup.
- Use `AnimatePresence` and `layout` for list changes. Keep keys stable (bill `id`).
- Decorative animation goes in `aria-hidden` elements.

## LocalStorage safety rules

1. **Never touch `window.localStorage` outside `useLocalStorage`.** Components talk to `useLedger`.
2. **Server snapshot is `null`.** Render a neutral placeholder until the value exists. Do not read storage during render on the server or in the first client render.
3. **Always `try/catch`** reads and writes. Blocked or full storage must not crash the app.
4. **Treat stored data as untrusted.** `JSON.parse` returns `unknown`. Validate every field, drop bad entries, and fall back to the default vault.
5. **Keep the snapshot reference stable.** `useSyncExternalStore` requires it. The hook caches by raw string.
6. **Use functional updates** (`setState(prev => ...)`) so quick actions do not overwrite each other.
7. **Version the key.** The key is `haunted-ledger:v1`. A change to the stored shape needs a new version and a migration or a safe reset. Adding a field with a safe default in `parseLedger` (as with `currency`) is backward compatible and keeps `v1`.
8. **Store dates as `YYYY-MM-DD` local-date strings,** not `Date` objects or UTC timestamps, for due dates. Use ISO timestamps only for event times such as `banishedAt`.
9. **Bound growth.** The Graveyard is capped at 200 entries.
10. **Never put secrets or personal identifiers in storage.** Bills hold only a name, amount, category, and date.
11. **Never use `dangerouslySetInnerHTML`.** User text renders as plain React text.

## Accessibility checks for every UI change

Labels on inputs, accessible names on buttons, focus ring visible, no information by color alone, reduced motion respected, and 4.5:1 text contrast on the obsidian background.
