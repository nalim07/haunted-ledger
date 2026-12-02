"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { todayISO } from "@/lib/dates";
import { validateBillDraft, type BillFields } from "@/lib/billInput";
import { moneyDigits, moneyStep } from "@/lib/money";
import { CATEGORIES, type BillKind, type Category } from "@/lib/types";

// One height for every control so the row lines up. 16px text on phones stops iOS from zooming on focus.
const field =
  "block h-11 w-full min-w-0 rounded-lg border border-zinc-700 bg-obsidian px-3 text-base text-bone placeholder:text-zinc-500 focus:border-phantom-soft sm:text-sm";
const label = "mb-1.5 block text-sm font-medium text-zinc-200";
const KINDS = [
  ["subscription", "Recurring"],
  ["one-time", "One-time"],
] as const;

interface Props {
  /** Unique per form instance, so ids and radio names do not collide. */
  idPrefix: string;
  /** ISO 4217 code that the amount is entered in. */
  currency: string;
  initial?: BillFields;
  submitLabel: React.ReactNode;
  /** Optional accessible name for the form (used by the edit form). */
  ariaLabel?: string;
  onSubmit: (b: BillFields) => void;
  onCancel?: () => void;
  /** Clear name and amount after a successful submit (add flow). */
  resetOnSubmit?: boolean;
  autoFocus?: boolean;
}

export function BillForm({ idPrefix, currency, initial, submitLabel, ariaLabel, onSubmit, onCancel, resetOnSubmit, autoFocus }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "Streaming");
  const [dueDate, setDueDate] = useState(() => initial?.dueDate ?? todayISO());
  const [kind, setKind] = useState<BillKind>(initial?.kind ?? "subscription");
  const [errors, setErrors] = useState<string[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) nameRef.current?.focus();
  }, [autoFocus]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateBillDraft({ name, amount, category, dueDate, kind }, currency);
    setErrors(result.ok ? [] : result.errors);
    if (!result.ok) return;
    onSubmit(result.value);
    if (resetOnSubmit) {
      setName("");
      setAmount("");
    }
  }

  const id = (s: string) => `${idPrefix}-${s}`;

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={ariaLabel}
      className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-6 sm:gap-x-4 lg:grid-cols-12"
    >
      <div className="col-span-2 sm:col-span-6 lg:col-span-3">
        <label htmlFor={id("name")} className={label}>Name</label>
        <input
          ref={nameRef}
          id={id("name")}
          className={field}
          value={name}
          maxLength={60}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          placeholder="Nightflix Premium"
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="col-span-1 sm:col-span-2 lg:col-span-2">
        <label htmlFor={id("amount")} className={label}>Amount ({currency})</label>
        <input
          id={id("amount")}
          className={field}
          type="number"
          inputMode={moneyDigits(currency) === 0 ? "numeric" : "decimal"}
          min={0}
          step={moneyStep(currency)}
          value={amount}
          placeholder={moneyDigits(currency) === 0 ? "1000" : "9.99"}
          onChange={(e) => setAmount(e.target.value)}
        />
      </div>
      <div className="col-span-1 sm:col-span-2 lg:col-span-2">
        <label htmlFor={id("category")} className={label}>Category</label>
        <select id={id("category")} className={field} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="col-span-2 sm:col-span-2 lg:col-span-2">
        <label htmlFor={id("due")} className={label}>Due date</label>
        <input id={id("due")} className={`${field} [color-scheme:dark]`} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      <fieldset className="col-span-2 min-w-0 sm:col-span-6 lg:col-span-3">
        <legend className={label}>Type</legend>
        {/* Segmented control: the radios stay real inputs (arrow keys, screen readers), the label is the big touch target. */}
        <div className="grid h-11 grid-cols-2 gap-1 rounded-lg border border-zinc-700 bg-obsidian p-1">
          {KINDS.map(([v, text]) => (
            <label
              key={v}
              className="group flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm font-semibold text-zinc-300 transition hover:text-bone has-[:checked]:bg-phantom has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-phantom-soft"
            >
              <input type="radio" name={id("kind")} value={v} checked={kind === v} onChange={() => setKind(v)} className="sr-only" />
              <Check aria-hidden className="hidden h-4 w-4 group-has-[:checked]:block" />
              {text}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="col-span-2 flex flex-col gap-3 sm:col-span-6 sm:flex-row sm:items-center lg:col-span-12">
        <div className="flex flex-col gap-2 sm:shrink-0 sm:flex-row [&>button]:w-full sm:[&>button]:w-auto">
          {submitLabel}
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-600 px-5 text-sm font-semibold text-zinc-300 transition hover:border-zinc-400"
            >
              Never mind
            </button>
          )}
        </div>
        {/* Above the buttons on phones so the keyboard never hides it. */}
        <div role="alert" className="order-first text-sm text-rose-400 empty:hidden sm:order-none">
          {errors.join(" ")}
        </div>
      </div>
    </form>
  );
}
