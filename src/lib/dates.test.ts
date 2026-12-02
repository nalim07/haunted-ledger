import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { addMonths } from "./dates";

describe("addMonths", () => {
  it("adds a plain month", () => {
    expect(addMonths("2026-03-15", 1)).toBe("2026-04-15");
  });

  it("clamps month-end days", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-03-31", 1)).toBe("2026-04-30");
  });

  it("handles leap years", () => {
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
  });

  it("rolls over December", () => {
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
    expect(addMonths("2026-12-31", 2)).toBe("2027-02-28");
  });

  it("subtracts months across a year boundary", () => {
    expect(addMonths("2026-01-31", -1)).toBe("2025-12-31");
  });

  it("always returns a valid date in the target month with day <= original", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 2000, max: 2050 }),
        fc.integer({ min: 1, max: 12 }),
        fc.integer({ min: 1, max: 28 }),
        fc.integer({ min: 1, max: 36 }),
        (y, m, d, n) => {
          const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const out = addMonths(iso, n);
          const total = y * 12 + (m - 1) + n;
          const expMonth = (total % 12) + 1;
          expect(Number(out.slice(5, 7))).toBe(expMonth);
          expect(Number(out.slice(0, 4))).toBe(Math.floor(total / 12));
          expect(Number(out.slice(8, 10))).toBe(d);
        },
      ),
    );
  });
});
