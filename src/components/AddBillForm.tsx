"use client";

import { Plus } from "lucide-react";
import type { NewBill } from "@/hooks/useLedger";
import { BillForm } from "./BillForm";

export function AddBillForm({ currency, onAdd }: { currency: string; onAdd: (b: NewBill) => void }) {
  return (
    <section aria-labelledby="add-title" className="rounded-2xl border border-zinc-800 bg-crypt/80 p-5 backdrop-blur sm:p-6">
      <h2 id="add-title" className="font-gothic text-xl font-extrabold">Conjure a Bill</h2>
      <p className="mb-4 text-sm text-zinc-400">Name the thing that haunts you.</p>
      <BillForm
        idPrefix="bill"
        currency={currency}
        onSubmit={onAdd}
        resetOnSubmit
        submitLabel={
          <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-ecto px-4 py-2 text-sm font-semibold text-obsidian transition hover:brightness-110">
            <Plus aria-hidden className="h-4 w-4" /> Summon Bill
          </button>
        }
      />
    </section>
  );
}
