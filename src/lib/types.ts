import { DEFAULT_CURRENCY } from "./money";

export const CATEGORIES = [
  "Streaming",
  "Cloud",
  "Fitness",
  "Utilities",
  "Housing",
  "Food",
  "Software",
  "Other",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type BillKind = "subscription" | "one-time";
export type BanishKind = "paid" | "cancelled";
export type HauntLevel = "calm" | "uneasy" | "possessed";

export interface Bill {
  id: string;
  name: string;
  amount: number;
  category: Category;
  /** Local calendar date, YYYY-MM-DD */
  dueDate: string;
  kind: BillKind;
}

export interface GraveEntry {
  id: string;
  name: string;
  amount: number;
  category: Category;
  kind: BillKind;
  outcome: BanishKind;
  /** ISO timestamp */
  banishedAt: string;
}

export interface LedgerState {
  /** ISO 4217 code. Amounts are plain numbers in this currency; changing it never converts them. */
  currency: string;
  budget: number;
  bills: Bill[];
  graveyard: GraveEntry[];
}

export const EMPTY_LEDGER: LedgerState = {
  currency: DEFAULT_CURRENCY,
  budget: 1000,
  bills: [],
  graveyard: [],
};
