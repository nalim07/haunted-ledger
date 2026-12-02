import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { analyze, levelFor, nextDueDate } from "./ledger";
import type { Bill } from "./types";

const TODAY = "2026-06-10";

let seq = 0;
const bill = (amount: number, dueDate: string, over: Partial<Bill> = {}): Bill => ({
  id: `b${seq++}`,
  name: "Bill",
  amount,
  category: "Other",
  dueDate,
  kind: "one-time",
  ...over,
});

describe("levelFor", () => {
  it("is calm below 0.60", () => {
    expect(levelFor(0)).toBe("calm");
    expect(levelFor(0.59)).toBe("calm");
  });

  it("is uneasy from 0.60 up to below 0.90", () => {
    expect(levelFor(0.6)).toBe("uneasy");
    expect(levelFor(0.89)).toBe("uneasy");
  });

  it("is possessed from 0.90", () => {
    expect(levelFor(0.9)).toBe("possessed");
    expect(levelFor(1)).toBe("possessed");
    expect(levelFor(Infinity)).toBe("possessed");
  });

  it("is monotonic in the ratio", () => {
    const rank = { calm: 0, uneasy: 1, possessed: 2 } as const;
    fc.assert(
      fc.property(fc.double({ min: 0, max: 5, noNaN: true }), fc.double({ min: 0, max: 5, noNaN: true }), (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(rank[levelFor(lo)]).toBeLessThanOrEqual(rank[levelFor(hi)]);
      }),
    );
  });
});

describe("analyze", () => {
  it("returns calm and zeros for no bills", () => {
    const a = analyze([], 1000, TODAY);
    expect(a).toMatchObject({ outstanding: 0, remaining: 1000, overBy: 0, ratio: 0, level: "calm" });
    expect(a.spectral).toHaveLength(0);
    expect(a.lurking).toHaveLength(0);
  });

  it("hits the threshold edges exactly", () => {
    const at = (amount: number) => analyze([bill(amount, "2026-06-28")], 100, TODAY).level;
    expect(at(59)).toBe("calm");
    expect(at(60)).toBe("uneasy");
    expect(at(89)).toBe("uneasy");
    expect(at(90)).toBe("possessed");
  });

  it("handles a zero budget", () => {
    expect(analyze([], 0, TODAY)).toMatchObject({ ratio: 0, level: "calm", remaining: 0, overBy: 0 });
    const a = analyze([bill(10, "2026-06-20")], 0, TODAY);
    expect(a.ratio).toBe(Infinity);
    expect(a.level).toBe("possessed");
    expect(a.overBy).toBe(10);
    expect(a.spectral[0].overBudget).toBe(true);
  });

  it("counts overdue bills as outstanding and spectral", () => {
    const a = analyze([bill(50, "2026-06-01")], 1000, TODAY);
    expect(a.outstanding).toBe(50);
    expect(a.spectral).toHaveLength(1);
    expect(a.spectral[0]).toMatchObject({ overdue: true, daysUntil: -9, dueSoon: true });
  });

  it("flags bills due within 5 days, but not day 6", () => {
    const a = analyze([bill(1, "2026-06-15"), bill(1, "2026-06-16")], 1000, TODAY);
    expect(a.spectral.map((s) => s.bill.dueDate)).toEqual(["2026-06-15"]);
    expect(a.lurking.map((s) => s.bill.dueDate)).toEqual(["2026-06-16"]);
  });

  it("excludes next-month bills from outstanding", () => {
    const a = analyze([bill(500, "2026-07-01"), bill(10, "2026-06-30")], 100, TODAY);
    expect(a.outstanding).toBe(10);
    const next = a.lurking.find((x) => x.bill.dueDate === "2026-07-01");
    expect(next?.inMonth).toBe(false);
  });

  it("flags the bill whose running total passes the budget, in due-date order", () => {
    const early = bill(60, "2026-06-20");
    const late = bill(60, "2026-06-25");
    const a = analyze([late, early], 100, TODAY);
    expect(a.lurking.map((x) => x.bill.id)).toEqual([early.id]);
    expect(a.spectral.map((x) => x.bill.id)).toEqual([late.id]);
    expect(a.spectral[0].overBudget).toBe(true);
    expect(a.overBy).toBe(20);
    expect(a.remaining).toBe(0);
  });

  it("does not mutate the input array", () => {
    const bills = [bill(1, "2026-06-25"), bill(1, "2026-06-12")];
    const copy = [...bills];
    analyze(bills, 100, TODAY);
    expect(bills).toEqual(copy);
  });

  it("rounds outstanding to cents", () => {
    const a = analyze([bill(0.1, "2026-06-20"), bill(0.2, "2026-06-21")], 100, TODAY);
    expect(a.outstanding).toBe(0.3);
  });

  it("partitions all bills and keeps remaining + overBy consistent", () => {
    const billArb = fc.record({
      amount: fc.integer({ min: 0, max: 50_000 }).map((c) => c / 100),
      day: fc.integer({ min: 1, max: 60 }),
    });
    fc.assert(
      fc.property(fc.array(billArb, { maxLength: 15 }), fc.integer({ min: 0, max: 100_000 }), (items, cents) => {
        const bills = items.map((i) => {
          const d = new Date(2026, 5, i.day);
          const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          return bill(i.amount, iso);
        });
        const budget = cents / 100;
        const a = analyze(bills, budget, TODAY);
        expect(a.spectral.length + a.lurking.length).toBe(bills.length);
        expect(a.remaining === 0 || a.overBy === 0).toBe(true);
        expect(a.remaining - a.overBy).toBeCloseTo(budget - a.outstanding, 6);
      }),
    );
  });
});

describe("nextDueDate", () => {
  it("moves a future-dated or current bill one month ahead", () => {
    expect(nextDueDate("2026-06-10", TODAY)).toBe("2026-07-10");
    expect(nextDueDate("2026-06-20", TODAY)).toBe("2026-07-20");
  });

  it("skips months until strictly after today for overdue subscriptions", () => {
    expect(nextDueDate("2026-03-05", TODAY)).toBe("2026-07-05");
  });

  it("clamps to month end without drifting the original day", () => {
    expect(nextDueDate("2026-01-31", "2026-01-31")).toBe("2026-02-28");
    expect(nextDueDate("2026-01-31", "2026-02-28")).toBe("2026-03-31");
  });

  it("rolls over December", () => {
    expect(nextDueDate("2026-12-20", "2026-12-20")).toBe("2027-01-20");
  });

  it("handles leap-day due dates", () => {
    expect(nextDueDate("2028-01-29", "2028-01-29")).toBe("2028-02-29");
  });

  it("is always strictly after today", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2020, max: 2030 }),
        fc.integer({ min: 1, max: 12 }),
        fc.integer({ min: 1, max: 28 }),
        fc.integer({ min: 0, max: 400 }),
        (y, m, d, offset) => {
          const due = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const t = new Date(y, m - 1, d + offset);
          const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
          expect(nextDueDate(due, today) > today).toBe(true);
        },
      ),
    );
  });
});
