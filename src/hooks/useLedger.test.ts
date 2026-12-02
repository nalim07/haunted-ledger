import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { parseLedger } from "./useLedger";
import { EMPTY_LEDGER } from "@/lib/types";

const goodBill = {
  id: "a",
  name: "Netflix",
  amount: 15.49,
  category: "Streaming",
  dueDate: "2026-06-20",
  kind: "subscription",
};
const goodGrave = {
  id: "g",
  name: "Rent",
  amount: 900,
  category: "Housing",
  kind: "one-time",
  outcome: "paid",
  banishedAt: "2026-06-01T10:00:00.000Z",
};

describe("parseLedger", () => {
  it("round-trips a valid ledger", () => {
    const state = { currency: "EUR", budget: 750, bills: [goodBill], graveyard: [goodGrave] };
    expect(parseLedger(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });

  it.each([null, undefined, 42, "text", true, []])("falls back to the default for %j", (raw) => {
    expect(parseLedger(raw)).toEqual(EMPTY_LEDGER);
  });

  it("uses defaults for missing or non-array collections", () => {
    expect(parseLedger({ budget: 5, bills: "x", graveyard: {} })).toEqual({
      currency: "USD",
      budget: 5,
      bills: [],
      graveyard: [],
    });
  });

  it.each([-1, NaN, Infinity, "100", null])("rejects budget %j", (budget) => {
    expect(parseLedger({ budget, bills: [], graveyard: [] }).budget).toBe(EMPTY_LEDGER.budget);
  });

  it("defaults to USD for a ledger saved before currencies existed", () => {
    expect(parseLedger({ budget: 5, bills: [], graveyard: [] }).currency).toBe("USD");
  });

  it("keeps a valid currency and leaves stored amounts untouched", () => {
    const out = parseLedger({ currency: "JPY", budget: 15.99, bills: [{ ...goodBill, amount: 15.99 }], graveyard: [] });
    expect(out.currency).toBe("JPY");
    expect(out.budget).toBe(15.99);
    expect(out.bills[0].amount).toBe(15.99);
  });

  it.each(["usd", "US", "USDX", "ABC", "", 840, null, {}])("falls back to USD for invalid currency %j", (currency) => {
    expect(parseLedger({ currency, budget: 1, bills: [], graveyard: [] }).currency).toBe("USD");
  });

  it("accepts a zero budget", () => {
    expect(parseLedger({ budget: 0 }).budget).toBe(0);
  });

  it("drops bills with bad fields but keeps good ones", () => {
    const bad = [
      { ...goodBill, id: 1 },
      { ...goodBill, name: null },
      { ...goodBill, amount: -5 },
      { ...goodBill, amount: "5" },
      { ...goodBill, category: "Gambling" },
      { ...goodBill, dueDate: "2026-02-30" },
      { ...goodBill, dueDate: "06/20/2026" },
      { ...goodBill, kind: "weekly" },
      null,
      "bill",
    ];
    const out = parseLedger({ budget: 100, bills: [...bad, goodBill], graveyard: [] });
    expect(out.bills).toEqual([goodBill]);
  });

  it("drops graveyard entries with bad fields", () => {
    const bad = [
      { ...goodGrave, outcome: "lost" },
      { ...goodGrave, banishedAt: 123 },
      { ...goodGrave, category: "x" },
      { ...goodGrave, amount: Infinity },
    ];
    const out = parseLedger({ budget: 100, bills: [], graveyard: [...bad, goodGrave] });
    expect(out.graveyard).toEqual([goodGrave]);
  });

  it("strips unknown extra fields", () => {
    const out = parseLedger({ budget: 1, bills: [{ ...goodBill, evil: "<script>" }], graveyard: [] });
    expect(out.bills[0]).toEqual(goodBill);
  });

  it("never throws on arbitrary JSON", () => {
    fc.assert(
      fc.property(fc.jsonValue(), (v) => {
        const out = parseLedger(v);
        expect(Array.isArray(out.bills)).toBe(true);
        expect(Array.isArray(out.graveyard)).toBe(true);
        expect(Number.isFinite(out.budget)).toBe(true);
      }),
    );
  });
});
