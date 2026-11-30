"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { todayISO, isISODate } from "@/lib/dates";
import { CATEGORIES, type BillKind, type Category } from "@/lib/types";
import type { NewBill } from "@/hooks/useLedger";

const field =
  "w-full rounded-lg border border-zinc-700 bg-obsidian px-3 py-2 text-bone placeholder:text-zinc-600 focus:border-phantom-soft";

export function AddBillForm({ onAdd }: { onAdd: (b: NewBill) => void }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Streaming");
  const [dueDate, setDueDate] = useState(() => todayISO());
  const [kind, setKind] = useState<BillKind>("subscription");
  const [errors, setErrors] = useState<string[]>([]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    const amt = Number(amount);
    if (!name.trim()) errs.push("Give the spirit a name.");
    if (amount === "" || !Number.isFinite(amt) || amt <= 0) errs.push("The cost must be greater than zero.");
    if (!isISODate(dueDate)) errs.push("Choose a due date.");
    setErrors(errs);
    if (errs.length) return;
    onAdd({ name: name.trim().slice(0, 60), amount: Math.round(amt * 100) / 100, category, dueDate, kind });
    setName("");
    setAmount("");
  }

  return (
    <section aria-labelledby="add-title" className="rounded-2xl border border-zinc-800 bg-crypt/80 p-5 backdrop-blur sm:p-6">
      <h2 id="add-title" className="font-gothic text-xl font-extrabold">Conjure a Bill</h2>
      <p className="mb-4 text-sm text-zinc-400">Name the thing that haunts you.</p>
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="bill-name" className="mb-1 block text-sm text-zinc-300">Name</label>
          <input id="bill-name" className={field} value={name} maxLength={60} placeholder="Nightflix Premium" onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="bill-amount" className="mb-1 block text-sm text-zinc-300">Amount ($)</label>
          <input id="bill-amount" className={field} type="number" inputMode="decimal" min={0} step="0.01" value={amount} placeholder="9.99" onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div>
          <label htmlFor="bill-category" className="mb-1 block text-sm text-zinc-300">Category</label>
          <select id="bill-category" className={field} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="bill-due" className="mb-1 block text-sm text-zinc-300">Due date</label>
          <input id="bill-due" className={`${field} [color-scheme:dark]`} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <fieldset>
          <legend className="mb-1 text-sm text-zinc-300">Type</legend>
          <div className="flex gap-3 py-2 text-sm">
            {([["subscription", "Recurring"], ["one-time", "One-time"]] as const).map(([v, label]) => (
              <label key={v} className="flex items-center gap-1.5">
                <input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} className="accent-phantom" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center gap-4">
          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-ecto px-4 py-2 text-sm font-semibold text-obsidian transition hover:brightness-110">
            <Plus aria-hidden className="h-4 w-4" /> Summon Bill
          </button>
          <div role="alert" className="text-sm text-blood">{errors.join(" ")}</div>
        </div>
      </form>
    </section>
  );
}
