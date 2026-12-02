"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cross, Flame, Scissors } from "lucide-react";
import { formatTimestamp } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { GraveEntry } from "@/lib/types";

export function GraveyardLedger({ entries, currency }: { entries: GraveEntry[]; currency: string }) {
  const paid = entries.filter((e) => e.outcome === "paid").reduce((s, e) => s + e.amount, 0);
  const saved = entries.filter((e) => e.outcome === "cancelled").reduce((s, e) => s + e.amount, 0);

  return (
    <section aria-labelledby="grave-title" className="glass overflow-hidden rounded-2xl border border-white/10 p-5 backdrop-blur-md sm:p-6">
      <h2 id="grave-title" className="mb-1 flex items-center gap-2 font-gothic text-xl font-extrabold">
        <Cross aria-hidden className="h-5 w-5 text-zinc-300" /> Graveyard Ledger
      </h2>
      <p className="mb-4 text-sm text-zinc-300">
        {entries.length === 0
          ? "No souls laid to rest. Exorcise a bill and it will be buried here."
          : `${entries.length} soul${entries.length === 1 ? "" : "s"} at rest · ${formatMoney(paid, currency)} paid · ${formatMoney(saved, currency)}/mo saved by severing`}
      </p>

      {entries.length > 0 && (
        <div
          tabIndex={0}
          role="region"
          aria-label="Banished bills"
          className="max-h-[28rem] overflow-y-auto rounded-xl bg-black/30 p-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.7)]"
        >
          <ul className="grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* New burials arrive with a flash; the first paint does not animate. */}
            <AnimatePresence initial={false}>
              {entries.map((e) => (
                <motion.li
                  key={e.id}
                  initial={{ opacity: 0, y: -18, scale: 0.94, filter: "blur(6px) brightness(2.4)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px) brightness(1)" }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="stone flex flex-col items-center rounded-t-[2.75rem] rounded-b-md border border-white/10 px-3 pb-4 pt-5 text-center"
                >
                  {e.outcome === "paid" ? (
                    <Flame aria-hidden className="h-4 w-4 text-ecto" />
                  ) : (
                    <Scissors aria-hidden className="h-4 w-4 text-rose-400" />
                  )}
                  <p className="engraved mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-300">
                    {e.outcome === "paid" ? "Banished" : "Severed"}
                  </p>
                  <p className="engraved mt-2 w-full break-words font-gothic text-base font-extrabold leading-tight text-zinc-50">
                    {e.name}
                  </p>
                  <p className="engraved mt-1 text-xs text-zinc-300">
                    {e.category} · {formatTimestamp(e.banishedAt)}
                  </p>
                  <p className="engraved mt-2 border-t border-white/10 pt-2 text-sm font-semibold tabular-nums text-zinc-100">
                    {formatMoney(e.amount, currency)}
                  </p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}
    </section>
  );
}
