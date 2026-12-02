import { addDays, endOfMonthISO } from "./dates";
import { DEFAULT_CURRENCY } from "./money";
import type { Bill, Category, GraveEntry, LedgerState } from "./types";

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Realistic haunted bills, dated relative to today and kept inside this month. */
export function buildDemoLedger(today: string): LedgerState {
  const monthEnd = endOfMonthISO(today);
  const due = (offset: number) => {
    const d = addDays(today, offset);
    return d > monthEnd ? monthEnd : d;
  };
  const bill = (
    name: string,
    amount: number,
    category: Category,
    offset: number,
    kind: Bill["kind"],
  ): Bill => ({ id: newId(), name, amount, category, dueDate: due(offset), kind });

  const grave = (
    name: string,
    amount: number,
    category: Category,
    outcome: GraveEntry["outcome"],
    daysAgo: number,
  ): GraveEntry => ({
    id: newId(),
    name,
    amount,
    category,
    kind: "subscription",
    outcome,
    banishedAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  });

  return {
    // Demo figures are dollar-scale, so the demo always opens in USD.
    currency: DEFAULT_CURRENCY,
    budget: 1200,
    bills: [
      bill("Midnight Pizza Tab", 28, "Food", 1, "one-time"),
      bill("Coven Code Pro", 20, "Software", 2, "subscription"),
      bill("Nightflix Premium", 15.99, "Streaming", 1, "subscription"),
      bill("Crypt Cloud Storage", 9.99, "Cloud", 3, "subscription"),
      bill("Iron Maiden Gym", 49, "Fitness", 4, "subscription"),
      bill("Exorcist's Plumber Repair", 240, "Other", -2, "one-time"),
      bill("Ouija Board Replacement", 35, "Other", 5, "one-time"),
      bill("Banshee Broadband", 79.99, "Utilities", 6, "subscription"),
      bill("Haunted Hills Rent", 650, "Housing", 9, "subscription"),
      bill("Wraith Music Unlimited", 11.99, "Streaming", 12, "subscription"),
    ],
    graveyard: [
      grave("Phantom Phone Bill", 45, "Utilities", "paid", 3),
      grave("Zombie Zumba Pass", 30, "Fitness", "cancelled", 8),
      grave("Lich Lawn Care", 60, "Other", "paid", 15),
    ],
  };
}
