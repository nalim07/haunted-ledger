import { Cross, Flame, Scissors } from "lucide-react";
import { formatTimestamp } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { GraveEntry } from "@/lib/types";

export function GraveyardLedger({ entries, currency }: { entries: GraveEntry[]; currency: string }) {
  const paid = entries.filter((e) => e.outcome === "paid").reduce((s, e) => s + e.amount, 0);
  const saved = entries.filter((e) => e.outcome === "cancelled").reduce((s, e) => s + e.amount, 0);

  return (
    <section aria-labelledby="grave-title" className="rounded-2xl border border-zinc-800 bg-crypt/80 p-5 backdrop-blur sm:p-6">
      <h2 id="grave-title" className="mb-1 flex items-center gap-2 font-gothic text-xl font-extrabold">
        <Cross aria-hidden className="h-5 w-5 text-zinc-400" /> Graveyard Ledger
      </h2>
      <p className="mb-4 text-sm text-zinc-400">
        {entries.length === 0
          ? "No souls laid to rest. Exorcise a bill and it will be buried here."
          : `${entries.length} soul${entries.length === 1 ? "" : "s"} at rest · ${formatMoney(paid, currency)} paid · ${formatMoney(saved, currency)}/mo saved by severing`}
      </p>
      {entries.length > 0 && (
        <ul tabIndex={0} aria-label="Banished bills" className="max-h-80 divide-y divide-zinc-800 overflow-y-auto rounded-lg border border-zinc-800">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
              <div className="flex min-w-0 items-center gap-2">
                {e.outcome === "paid" ? (
                  <Flame aria-hidden className="h-4 w-4 shrink-0 text-ecto" />
                ) : (
                  <Scissors aria-hidden className="h-4 w-4 shrink-0 text-blood" />
                )}
                <span className="truncate text-zinc-300 line-through decoration-zinc-600">{e.name}</span>
                <span className="shrink-0 text-xs text-zinc-500">
                  {e.outcome === "paid" ? "banished" : "severed"} {formatTimestamp(e.banishedAt)}
                </span>
              </div>
              <span className="shrink-0 tabular-nums text-zinc-400">{formatMoney(e.amount, currency)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
