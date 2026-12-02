"use client";

import { useRef, useState } from "react";
import { POPULAR_CURRENCIES, isValidCurrencyCode } from "@/lib/money";

const OTHER = "__other__";

interface Props {
  value: string;
  onChange: (code: string) => void;
}

const field =
  "rounded-lg border border-zinc-700 bg-obsidian px-3 py-2 text-bone focus:border-phantom-soft";

/** Popular currencies in a select, plus a field for any other ISO 4217 code. */
export function CurrencySelect({ value, onChange }: Props) {
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const isPopular = POPULAR_CURRENCIES.some((c) => c.code === value);

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const code = draft.trim().toUpperCase();
    if (!isValidCurrencyCode(code)) {
      setError(
        code.length === 3
          ? `"${code}" is not a recognised ISO 4217 currency code.`
          : "Use a 3-letter ISO 4217 code, like CHF.",
      );
      input.current?.focus();
      return;
    }
    onChange(code);
    setCustom(false);
    setDraft("");
    setError("");
  }

  return (
    <div>
      <label htmlFor="currency" className="mb-1 block text-xs uppercase tracking-wider text-zinc-400">
        Currency
      </label>
      <select
        id="currency"
        className={`${field} w-full sm:w-56`}
        value={custom ? OTHER : value}
        onChange={(e) => {
          if (e.target.value === OTHER) {
            setCustom(true);
            // Wait for the input to mount before moving focus.
            requestAnimationFrame(() => input.current?.focus());
          } else {
            setCustom(false);
            setError("");
            onChange(e.target.value);
          }
        }}
      >
        <optgroup label="Popular">
          {POPULAR_CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} · {c.name}
            </option>
          ))}
        </optgroup>
        {!isPopular && (
          <optgroup label="Current">
            <option value={value}>{value}</option>
          </optgroup>
        )}
        <optgroup label="Other">
          <option value={OTHER}>Other code…</option>
        </optgroup>
      </select>

      {custom && (
        <form onSubmit={apply} noValidate className="mt-2 flex flex-wrap items-start gap-2">
          <div>
            <label htmlFor="currency-code" className="sr-only">
              ISO 4217 currency code
            </label>
            <input
              ref={input}
              id="currency-code"
              value={draft}
              maxLength={3}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              placeholder="CHF"
              aria-describedby="currency-code-help"
              onChange={(e) => {
                setDraft(e.target.value.toUpperCase());
                setError("");
              }}
              className={`${field} w-24 uppercase tracking-widest placeholder:text-zinc-600`}
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-phantom px-3 py-2 text-sm font-semibold text-white transition hover:bg-phantom-soft"
          >
            Use code
          </button>
          <button
            type="button"
            onClick={() => {
              setCustom(false);
              setError("");
            }}
            className="rounded-lg border border-zinc-600 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-zinc-400"
          >
            Never mind
          </button>
          <p id="currency-code-help" className="basis-full text-xs text-zinc-400">
            Any 3-letter ISO 4217 code.
          </p>
          <div role="alert" className="basis-full text-sm text-rose-400">
            {error}
          </div>
        </form>
      )}
    </div>
  );
}
