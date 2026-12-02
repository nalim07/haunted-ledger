export const DEFAULT_CURRENCY = "USD";

export const POPULAR_CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "IDR", name: "Indonesian Rupiah" },
  { code: "SGD", name: "Singapore Dollar" },
  { code: "MYR", name: "Malaysian Ringgit" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "KRW", name: "South Korean Won" },
  { code: "INR", name: "Indian Rupee" },
  { code: "CNY", name: "Chinese Yuan" },
  { code: "BRL", name: "Brazilian Real" },
  { code: "MXN", name: "Mexican Peso" },
  { code: "PHP", name: "Philippine Peso" },
  { code: "THB", name: "Thai Baht" },
  { code: "VND", name: "Vietnamese Dong" },
] as const;

/**
 * Shown without decimals regardless of what the browser's ICU data says.
 * CLDR lists IDR with 2 digits, but nobody prices anything in sen.
 */
const WHOLE_UNIT_CURRENCIES: ReadonlySet<string> = new Set(["IDR", "JPY", "KRW", "VND"]);

let supported: ReadonlySet<string> | null | undefined;

function supportedCodes(): ReadonlySet<string> | null {
  if (supported !== undefined) return supported;
  try {
    supported = new Set(Intl.supportedValuesOf("currency"));
  } catch {
    supported = null; // older engine: fall back to a well-formedness check
  }
  return supported;
}

/** True for an uppercase 3-letter ISO 4217 code the runtime can format. */
export function isValidCurrencyCode(code: unknown): boolean {
  if (typeof code !== "string" || !/^[A-Z]{3}$/.test(code)) return false;
  const known = supportedCodes();
  if (known) return known.has(code);
  try {
    new Intl.NumberFormat("en-US", { style: "currency", currency: code });
    return true;
  } catch {
    return false;
  }
}

/** Trim and uppercase user input. Returns USD for anything that is not a valid code. */
export function normalizeCurrency(input: unknown): string {
  if (typeof input !== "string") return DEFAULT_CURRENCY;
  const code = input.trim().toUpperCase();
  return isValidCurrencyCode(code) ? code : DEFAULT_CURRENCY;
}

const digitsCache = new Map<string, number>();

/** Number of decimal places shown and accepted for a currency. */
export function moneyDigits(currency: string): number {
  const code = normalizeCurrency(currency);
  if (WHOLE_UNIT_CURRENCIES.has(code)) return 0;
  let d = digitsCache.get(code);
  if (d === undefined) {
    d = new Intl.NumberFormat("en-US", { style: "currency", currency: code }).resolvedOptions()
      .maximumFractionDigits ?? 2;
    digitsCache.set(code, d);
  }
  return d;
}

/** The `step` attribute for a money input: "1" for whole-unit currencies, "0.01" for most others. */
export function moneyStep(currency: string): string {
  const d = moneyDigits(currency);
  return d === 0 ? "1" : `0.${"0".repeat(d - 1)}1`;
}

/** Round to the currency's precision. */
export function roundMoney(n: number, currency: string): number {
  const f = 10 ** moneyDigits(currency);
  return Math.round(n * f) / f;
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Format an amount in the given ISO 4217 currency. Stored numbers are never changed. */
export function formatMoney(n: number, currency: string = DEFAULT_CURRENCY): string {
  const code = normalizeCurrency(currency);
  let f = formatters.get(code);
  if (!f) {
    const d = moneyDigits(code);
    f = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
    formatters.set(code, f);
  }
  return f.format(n);
}

/** Symbol for a currency in en-US, such as "$", "€", or "Rp". Falls back to the code. */
export function currencySymbol(currency: string): string {
  const code = normalizeCurrency(currency);
  const part = new Intl.NumberFormat("en-US", { style: "currency", currency: code })
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? code;
}
