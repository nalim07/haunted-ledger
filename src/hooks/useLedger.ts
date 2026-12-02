"use client";

import { useCallback, useMemo } from "react";
import { isISODate, todayISO } from "@/lib/dates";
import { buildDemoLedger, newId } from "@/lib/demo";
import { analyze, nextDueDate } from "@/lib/ledger";
import { isValidCurrencyCode, normalizeCurrency } from "@/lib/money";
import {
  CATEGORIES,
  EMPTY_LEDGER,
  type BanishKind,
  type Bill,
  type Category,
  type GraveEntry,
  type LedgerState,
} from "@/lib/types";
import { useLocalStorage } from "./useLocalStorage";

const KEY = "haunted-ledger:v1";
const GRAVE_CAP = 200;

const isCategory = (c: unknown): c is Category =>
  (CATEGORIES as readonly string[]).includes(c as string);
const isMoney = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

export function parseLedger(raw: unknown): LedgerState {
  if (!isRecord(raw)) return EMPTY_LEDGER;
  const bills = (Array.isArray(raw.bills) ? raw.bills : []).flatMap((b): Bill[] =>
    isRecord(b) &&
    typeof b.id === "string" &&
    typeof b.name === "string" &&
    isMoney(b.amount) &&
    isCategory(b.category) &&
    isISODate(b.dueDate) &&
    (b.kind === "subscription" || b.kind === "one-time")
      ? [{ id: b.id, name: b.name, amount: b.amount, category: b.category, dueDate: b.dueDate, kind: b.kind }]
      : [],
  );
  const graveyard = (Array.isArray(raw.graveyard) ? raw.graveyard : []).flatMap(
    (g): GraveEntry[] =>
      isRecord(g) &&
      typeof g.id === "string" &&
      typeof g.name === "string" &&
      isMoney(g.amount) &&
      isCategory(g.category) &&
      (g.kind === "subscription" || g.kind === "one-time") &&
      (g.outcome === "paid" || g.outcome === "cancelled") &&
      typeof g.banishedAt === "string"
        ? [{ id: g.id, name: g.name, amount: g.amount, category: g.category, kind: g.kind, outcome: g.outcome, banishedAt: g.banishedAt }]
        : [],
  );
  // `currency` was added after v1 shipped: a missing or invalid value safely becomes USD.
  return {
    currency: normalizeCurrency(raw.currency),
    budget: isMoney(raw.budget) ? raw.budget : EMPTY_LEDGER.budget,
    bills,
    graveyard,
  };
}

export type NewBill = Omit<Bill, "id">;

export function useLedger() {
  const [state, setState] = useLocalStorage<LedgerState>(KEY, EMPTY_LEDGER, parseLedger);

  const today = state ? todayISO() : null;
  const analysis = useMemo(
    () => (state && today ? analyze(state.bills, state.budget, today) : null),
    [state, today],
  );

  const setBudget = useCallback(
    (budget: number) => setState((s) => ({ ...s, budget })),
    [setState],
  );

  /** Switch display currency. Stored amounts are not converted. Invalid codes are ignored. */
  const setCurrency = useCallback(
    (code: string) => {
      if (!isValidCurrencyCode(code)) return;
      setState((s) => ({ ...s, currency: code }));
    },
    [setState],
  );

  const addBill = useCallback(
    (bill: NewBill) =>
      setState((s) => ({ ...s, bills: [...s.bills, { ...bill, id: newId() }] })),
    [setState],
  );

  /** Replace a bill's fields in place. Keeps the id; the Graveyard is untouched. */
  const updateBill = useCallback(
    (id: string, fields: NewBill) =>
      setState((s) => ({
        ...s,
        bills: s.bills.map((b) => (b.id === id ? { ...fields, id } : b)),
      })),
    [setState],
  );

  /** Pay (or cancel) a bill. Paid subscriptions return next cycle. Returns the banished bill. */
  const exorcise = useCallback(
    (id: string, outcome: BanishKind): Bill | undefined => {
      let found: Bill | undefined;
      setState((s) => {
        found = s.bills.find((b) => b.id === id);
        if (!found) return s;
        const grave: GraveEntry = {
          id: newId(),
          name: found.name,
          amount: found.amount,
          category: found.category,
          kind: found.kind,
          outcome,
          banishedAt: new Date().toISOString(),
        };
        const returns = found.kind === "subscription" && outcome === "paid";
        const target = found;
        return {
          ...s,
          bills: returns
            ? s.bills.map((b) =>
                b.id === id ? { ...b, dueDate: nextDueDate(target.dueDate, todayISO()) } : b,
              )
            : s.bills.filter((b) => b.id !== id),
          graveyard: [grave, ...s.graveyard].slice(0, GRAVE_CAP),
        };
      });
      return found;
    },
    [setState],
  );

  const summonDemo = useCallback(
    () => setState(buildDemoLedger(todayISO())),
    [setState],
  );
  const resetVault = useCallback(() => setState(EMPTY_LEDGER), [setState]);

  const isEmpty = !!state && state.bills.length === 0 && state.graveyard.length === 0;

  return { state, analysis, today, isEmpty, setBudget, setCurrency, addBill, updateBill, exorcise, summonDemo, resetVault };
}
