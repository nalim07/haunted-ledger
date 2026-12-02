import { describe, expect, it } from "vitest";
import { validateBillDraft } from "./billInput";
import { buildDemoLedger } from "./demo";
import {
  DEFAULT_CURRENCY,
  POPULAR_CURRENCIES,
  currencySymbol,
  formatMoney,
  isValidCurrencyCode,
  moneyDigits,
  moneyStep,
  normalizeCurrency,
  roundMoney,
} from "./money";

describe("currency codes", () => {
  it("defaults to USD", () => {
    expect(DEFAULT_CURRENCY).toBe("USD");
    expect(formatMoney(1200)).toBe("$1,200.00");
  });

  it.each(POPULAR_CURRENCIES.map((c) => c.code))("recognises popular currency %s", (code) => {
    expect(isValidCurrencyCode(code)).toBe(true);
  });

  it("lists the 17 popular currencies", () => {
    expect(POPULAR_CURRENCIES.map((c) => c.code)).toEqual([
      "USD", "EUR", "GBP", "JPY", "IDR", "SGD", "MYR", "AUD", "CAD", "KRW", "INR", "CNY", "BRL", "MXN", "PHP", "THB", "VND",
    ]);
  });

  it("accepts other real ISO 4217 codes", () => {
    expect(isValidCurrencyCode("CHF")).toBe(true);
    expect(isValidCurrencyCode("KWD")).toBe(true);
  });

  it.each(["usd", "US", "USDD", "ABC", "12A", "", " USD", null, undefined, 840])("rejects %j", (code) => {
    expect(isValidCurrencyCode(code)).toBe(false);
  });

  it("normalizes input and falls back to USD", () => {
    expect(normalizeCurrency(" eur ")).toBe("EUR");
    expect(normalizeCurrency("nope")).toBe("USD");
    expect(normalizeCurrency(undefined)).toBe("USD");
  });
});

describe("precision", () => {
  it.each(["IDR", "JPY", "KRW", "VND"])("%s has no decimals", (code) => {
    expect(moneyDigits(code)).toBe(0);
    expect(moneyStep(code)).toBe("1");
    expect(formatMoney(1234.5, code)).not.toContain(".");
  });

  it.each(["USD", "EUR", "GBP", "SGD", "MYR", "AUD", "CAD", "INR", "CNY", "BRL", "MXN", "PHP", "THB"])(
    "%s has two decimals",
    (code) => {
      expect(moneyDigits(code)).toBe(2);
      expect(moneyStep(code)).toBe("0.01");
      expect(formatMoney(1234.5, code)).toMatch(/\.50$/);
    },
  );

  it("supports three-decimal currencies", () => {
    expect(moneyDigits("KWD")).toBe(3);
    expect(moneyStep("KWD")).toBe("0.001");
  });

  it("rounds to the currency's precision", () => {
    expect(roundMoney(15.989, "USD")).toBe(15.99);
    expect(roundMoney(1500.6, "JPY")).toBe(1501);
  });
});

describe("formatMoney", () => {
  it("formats with the selected currency's symbol", () => {
    expect(formatMoney(1234.5, "EUR")).toBe("€1,234.50");
    expect(formatMoney(1234.5, "GBP")).toBe("£1,234.50");
    expect(formatMoney(1234.5, "JPY")).toBe("¥1,235");
    expect(formatMoney(1234.5, "CAD")).toBe("CA$1,234.50");
  });

  it("falls back to USD formatting for an invalid code instead of throwing", () => {
    expect(formatMoney(5, "nope")).toBe("$5.00");
  });

  it("only changes the display, never the stored number", () => {
    const amount = 15.99;
    expect(formatMoney(amount, "JPY")).toBe("¥16");
    expect(formatMoney(amount, "USD")).toBe("$15.99");
    expect(amount).toBe(15.99);
  });

  it("returns a currency symbol", () => {
    expect(currencySymbol("USD")).toBe("$");
    expect(currencySymbol("EUR")).toBe("€");
  });
});

describe("bill validation per currency", () => {
  const draft = { name: "Rent", amount: "1500.6", category: "Housing", dueDate: "2026-06-10", kind: "one-time" } as const;

  it("rounds to whole units for JPY", () => {
    const r = validateBillDraft(draft, "JPY");
    expect(r.ok && r.value.amount).toBe(1501);
  });

  it("rounds to cents for USD by default", () => {
    const r = validateBillDraft({ ...draft, amount: "9.999" });
    expect(r.ok && r.value.amount).toBe(10);
  });

  it("rejects an amount that rounds to zero", () => {
    const r = validateBillDraft({ ...draft, amount: "0.4" }, "JPY");
    expect(r.ok).toBe(false);
  });
});

describe("demo data", () => {
  it("is always USD", () => {
    expect(buildDemoLedger("2026-06-15").currency).toBe("USD");
  });
});
