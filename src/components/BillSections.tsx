"use client";

import { AnimatePresence } from "framer-motion";
import { Eye, Skull } from "lucide-react";
import type { AnnotatedBill } from "@/lib/ledger";
import type { BillFields } from "@/lib/billInput";
import type { BanishKind } from "@/lib/types";
import { SpectralBillCard } from "./SpectralBillCard";

interface Props {
  currency: string;
  spectral: AnnotatedBill[];
  lurking: AnnotatedBill[];
  onExorcise: (id: string, outcome: BanishKind) => void;
  onEdit: (id: string, fields: BillFields) => void;
  onBanishStart?: (outcome: BanishKind) => void;
}

export function BillSections({ currency, spectral, lurking, onExorcise, onEdit, onBanishStart }: Props) {
  return (
    <>
      <section aria-labelledby="spectral-title">
        <h2 id="spectral-title" className="mb-1 flex items-center gap-2 font-gothic text-xl font-extrabold">
          <Skull aria-hidden className="h-5 w-5 text-blood" /> Spectral Bills
        </h2>
        <p className="mb-4 text-sm text-zinc-400">
          Due within 5 days, overdue, or pushing you past your budget. They will not leave on their own.
        </p>
        {spectral.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-700 p-6 text-center text-zinc-400">
            No spirits manifest tonight. The vault is peaceful.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {spectral.map((it, i) => (
                <SpectralBillCard currency={currency} key={it.bill.id} item={it} index={i} onExorcise={onExorcise} onEdit={onEdit} onBanishStart={onBanishStart} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <section aria-labelledby="lurking-title">
        <h2 id="lurking-title" className="mb-1 flex items-center gap-2 font-gothic text-xl font-extrabold">
          <Eye aria-hidden className="h-5 w-5 text-zinc-400" /> Lurking in the Shadows
        </h2>
        <p className="mb-4 text-sm text-zinc-400">Bills that are still sleeping. They will wake as their due date nears.</p>
        {lurking.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-700 p-6 text-center text-zinc-400">
            Nothing lurks here. Yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {lurking.map((it, i) => (
                <SpectralBillCard currency={currency} key={it.bill.id} item={it} index={i} onExorcise={onExorcise} onEdit={onEdit} onBanishStart={onBanishStart} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </>
  );
}
