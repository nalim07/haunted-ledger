"use client";

import { Plus } from "lucide-react";
import type { NewBill } from "@/hooks/useLedger";
import { BillForm } from "./BillForm";

export function AddBillForm({ currency, onAdd }: { currency: string; onAdd: (b: NewBill) => void }) {
  return (
    <section aria-labelledby="add-title" className="glass rounded-2xl border border-white/10 p-5 backdrop-blur-md sm:p-6">
      <h2 id="add-title" className="font-gothic text-xl font-extrabold">Conjure a Bill</h2>
      <p className="mb-5 text-sm text-zinc-300">Name the thing that haunts you.</p>
      <BillForm
        idPrefix="bill"
        currency={currency}
        onSubmit={onAdd}
        resetOnSubmit
        submitLabel={
          <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-ecto px-5 text-sm font-semibold text-obsidian shadow-[0_0_16px_-2px_rgba(16,185,129,0.5)] transition hover:brightness-110">
            <Plus aria-hidden className="h-4 w-4" /> Summon Bill
          </button>
        }
      />
    </section>
  );
}
