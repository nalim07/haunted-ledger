"use client";

import { useEffect, useRef, useState } from "react";
import { todayISO } from "@/lib/dates";
import { validateBillDraft, type BillFields } from "@/lib/billInput";
import { moneyDigits, moneyStep } from "@/lib/money";
import { CATEGORIES, type BillKind, type Category } from "@/lib/types";

const field =
  "w-full rounded-lg border border-zinc-700 bg-obsidian px-3 py-2 text-bone placeholder:text-zinc-600 focus:border-phantom-soft";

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
    <form onSubmit={submit} noValidate aria-label={ariaLabel} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
      <div className="lg:col-span-2">
        <label htmlFor={id("name")} className="mb-1 block text-sm text-zinc-300">Name</label>
        <input ref={nameRef} id={id("name")} className={field} value={name} maxLength={60} placeholder="Nightflix Premium" onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label htmlFor={id("amount")} className="mb-1 block text-sm text-zinc-300">Amount ({currency})</label>
        <input id={id("amount")} className={field} type="number" inputMode="decimal" min={0} step={moneyStep(currency)} value={amount} placeholder={moneyDigits(currency) === 0 ? "1000" : "9.99"} onChange={(e) => setAmount(e.target.value)} />
      </div>
      <div>
        <label htmlFor={id("category")} className="mb-1 block text-sm text-zinc-300">Category</label>
        <select id={id("category")} className={field} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={id("due")} className="mb-1 block text-sm text-zinc-300">Due date</label>
        <input id={id("due")} className={`${field} [color-scheme:dark]`} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      <fieldset>
        <legend className="mb-1 text-sm text-zinc-300">Type</legend>
        <div className="flex gap-3 py-2 text-sm">
          {([["subscription", "Recurring"], ["one-time", "One-time"]] as const).map(([v, label]) => (
            <label key={v} className="flex items-center gap-1.5">
              <input type="radio" name={id("kind")} value={v} checked={kind === v} onChange={() => setKind(v)} className="accent-phantom" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-6">
        {submitLabel}
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border border-zinc-600 px-4 py-2 text-sm font-semibold text-zinc-300 transition hover:border-zinc-400">
            Never mind
          </button>
        )}
        <div role="alert" className="text-sm text-rose-400">{errors.join(" ")}</div>
      </div>
    </form>
  );
}
