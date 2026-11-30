"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Flame, Ghost, Scissors } from "lucide-react";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { AnnotatedBill } from "@/lib/ledger";
import type { BanishKind } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";
import { ExorcismBurst } from "./ExorcismBurst";

interface Props {
  item: AnnotatedBill;
  index: number;
  onExorcise: (id: string, outcome: BanishKind) => void;
}

const BANISH_MS = 850;

function dueLabel(days: number) {
  if (days < 0) return `Overdue by ${-days} day${days === -1 ? "" : "s"}`;
  if (days === 0) return "Due tonight";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

export function SpectralBillCard({ item, index, onExorcise }: Props) {
  const { bill, spectral, overdue, overBudget, daysUntil } = item;
  const reduce = useReducedMotion();
  const [banishing, setBanishing] = useState<BanishKind | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function banish(outcome: BanishKind) {
    if (banishing) return;
    if (reduce) {
      onExorcise(bill.id, outcome);
      return;
    }
    setBanishing(outcome);
    timer.current = setTimeout(() => {
      onExorcise(bill.id, outcome);
      setBanishing(null);
    }, BANISH_MS);
  }

  const danger = overdue || overBudget;
  const tone = !spectral
    ? "border-zinc-800 bg-crypt/70"
    : danger
      ? "border-blood/70 bg-blood/10 shadow-[0_0_28px_-6px_#e11d48]"
      : "border-phantom/70 bg-phantom/10 shadow-[0_0_28px_-6px_#7e22ce]";

  return (
    <motion.li
      layout={!reduce}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className="relative list-none"
    >
      <motion.div
        animate={
          banishing
            ? { opacity: 0, scale: 0.55, y: -60, rotate: 7, filter: "blur(10px)" }
            : { opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px)" }
        }
        transition={{ duration: banishing ? BANISH_MS / 1000 : 0.3, ease: "easeIn" }}
      >
        <motion.article
          aria-label={`${bill.name}, ${formatMoney(bill.amount)}, ${dueLabel(daysUntil)}`}
          animate={spectral && !banishing ? { y: [0, -6, 0] } : { y: 0 }}
          transition={spectral ? { duration: 4 + (index % 3), repeat: Infinity, ease: "easeInOut", delay: index * 0.35 } : undefined}
          className={`flex flex-col gap-3 rounded-2xl border p-4 backdrop-blur sm:flex-row sm:items-center ${tone}`}
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {spectral ? (
              <Ghost aria-hidden className={`h-9 w-9 shrink-0 ${danger ? "text-blood" : "text-phantom-soft"} animate-flicker`} />
            ) : (
              <CategoryIcon category={bill.category} className="h-7 w-7 shrink-0 text-zinc-500" />
            )}
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-bone">{bill.name}</h3>
              <p className="text-xs text-zinc-400">
                {bill.category} · {bill.kind === "subscription" ? "Recurring monthly" : "One-time"} · {formatDate(bill.dueDate)}
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Chip tone={overdue ? "blood" : item.dueSoon ? "phantom" : "zinc"}>{dueLabel(daysUntil)}</Chip>
                {overBudget && <Chip tone="blood">Pushes you over budget</Chip>}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xl font-bold tabular-nums text-bone">{formatMoney(bill.amount)}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!!banishing}
                onClick={() => banish("paid")}
                aria-label={`Exorcise ${bill.name}: mark as paid`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ecto px-3 py-2 text-sm font-semibold text-obsidian transition hover:brightness-110 disabled:opacity-60"
              >
                <Flame aria-hidden className="h-4 w-4" /> Exorcise
              </button>
              {bill.kind === "subscription" && (
                <button
                  type="button"
                  disabled={!!banishing}
                  onClick={() => banish("cancelled")}
                  aria-label={`Sever ${bill.name}: cancel subscription`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-600 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-blood hover:text-blood disabled:opacity-60"
                >
                  <Scissors aria-hidden className="h-4 w-4" /> Cancel
                </button>
              )}
            </div>
          </div>
        </motion.article>
      </motion.div>
      {banishing && <ExorcismBurst />}
    </motion.li>
  );
}

function Chip({ tone, children }: { tone: "blood" | "phantom" | "zinc"; children: React.ReactNode }) {
  const c = {
    blood: "bg-blood/20 text-rose-300",
    phantom: "bg-phantom/30 text-purple-200",
    zinc: "bg-zinc-800 text-zinc-300",
  }[tone];
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${c}`}>{children}</span>;
}
