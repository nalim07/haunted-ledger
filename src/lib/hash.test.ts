import { describe, expect, it } from "vitest";
import { hash01 } from "./hash";

describe("hash01", () => {
  it("is deterministic", () => {
    expect(hash01("abc", 2)).toBe(hash01("abc", 2));
  });

  it("stays inside [0, 1)", () => {
    for (let i = 0; i < 500; i++) {
      const n = hash01(`bill-${i}`, i % 5);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  it("varies with the input and the salt", () => {
    expect(hash01("a")).not.toBe(hash01("b"));
    expect(hash01("a", 0)).not.toBe(hash01("a", 1));
  });

  it("spreads values across the range", () => {
    const vals = Array.from({ length: 200 }, (_, i) => hash01(`id-${i}`));
    expect(Math.min(...vals)).toBeLessThan(0.2);
    expect(Math.max(...vals)).toBeGreaterThan(0.8);
  });
});
