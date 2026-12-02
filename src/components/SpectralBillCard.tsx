"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Flame, Pencil, Save, Scissors } from "lucide-react";
import type { BillFields } from "@/lib/billInput";
import { formatDate } from "@/lib/dates";
import { hash01 } from "@/lib/hash";
import { formatMoney } from "@/lib/money";
import type { AnnotatedBill } from "@/lib/ledger";
import type { BanishKind } from "@/lib/types";
import { BillForm } from "./BillForm";
import { CategoryIcon } from "./CategoryIcon";
import { ExorcismBurst } from "./ExorcismBurst";
import { SpiritIcon, type SpiritMood } from "./SpiritIcon";

interface Props {
  currency: string;
  item: AnnotatedBill;
  index: number;
  onExorcise: (id: string, outcome: BanishKind) => void;
  onEdit: (id: string, fields: BillFields) => void;
  /** Fires the moment the ritual starts, before the animation runs. */
  onBanishStart?: (outcome: BanishKind) => void;
}

const BANISH_MS = 850;

function dueLabel(days: number) {
  if (days < 0) return `Overdue by ${-days} day${days === -1 ? "" : "s"}`;
  if (days === 0) return "Due tonight";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

function moodFor(item: AnnotatedBill): SpiritMood {
  if (item.overdue) return "overdue";
  if (item.overBudget) return "breaker";
  if (item.dueSoon) return "soon";
  return "calm";
}

export function SpectralBillCard({ currency, item, index, onExorcise, onEdit, onBanishStart }: Props) {
  const { bill, spectral, overdue, overBudget, daysUntil } = item;
  const reduce = useReducedMotion();
  const [editing, setEditing] = useState(false);
  const editBtn = useRef<HTMLButtonElement>(null);
  const [banishing, setBanishing] = useState<BanishKind | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 3D tilt toward the pointer.
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const tiltX = useSpring(rx, { stiffness: 180, damping: 16 });
  const tiltY = useSpring(ry, { stiffness: 180, damping: 16 });

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function banish(outcome: BanishKind) {
    if (banishing) return;
    onBanishStart?.(outcome);
    rx.set(0);
    ry.set(0);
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

  function closeEdit() {
    setEditing(false);
    // Return focus to the Edit button once it is back in the DOM.
    requestAnimationFrame(() => editBtn.current?.focus());
  }

  function onPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (reduce || banishing || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set((((e.clientX - r.left) / r.width) - 0.5) * 9);
    rx.set(-(((e.clientY - r.top) / r.height) - 0.5) * 7);
  }

  function resetTilt() {
    rx.set(0);
    ry.set(0);
  }

  const danger = overdue || overBudget;
  const mood = moodFor(item);
  const tone = !spectral
    ? "border-white/10"
    : danger
      ? "border-blood/60 [--glow:rgb(225_29_72/0.5)]"
      : "border-phantom/60 [--glow:rgb(168_85_247/0.5)]";

  // Each spirit levitates on its own rhythm, derived from its id.
  const dur = 4.2 + hash01(bill.id, 1) * 2.6;
  const amp = 5 + hash01(bill.id, 2) * 6;
  const sway = 0.3 + hash01(bill.id, 3) * 0.5;
  const delay = (index % 5) * 0.15 + hash01(bill.id, 4) * 1.2;
  const float = spectral && !banishing && !reduce;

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
            ? { opacity: 0, scale: 0.55, y: -60, rotate: 7, filter: "blur(10px) brightness(1.9)" }
            : { opacity: 1, scale: 1, y: 0, rotate: 0, filter: "blur(0px) brightness(1)" }
        }
        transition={{ duration: banishing ? BANISH_MS / 1000 : 0.3, ease: "easeIn" }}
      >
        {editing ? (
          <section
            aria-label={`Edit ${bill.name}`}
            className="glass rounded-2xl border border-phantom/60 p-4 backdrop-blur-md [--glow:rgb(168_85_247/0.4)]"
          >
            <BillForm
              idPrefix={`edit-${bill.id}`}
              currency={currency}
              ariaLabel={`Edit ${bill.name}`}
              initial={{ name: bill.name, amount: bill.amount, category: bill.category, dueDate: bill.dueDate, kind: bill.kind }}
              autoFocus
              onSubmit={(fields) => {
                onEdit(bill.id, fields);
                closeEdit();
              }}
              onCancel={closeEdit}
              submitLabel={
                <button
                  type="submit"
                  aria-label={`Save changes to ${bill.name}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-ecto px-5 text-sm font-semibold text-obsidian transition hover:brightness-110"
                >
                  <Save aria-hidden className="h-4 w-4" /> Save changes
                </button>
              }
            />
          </section>
        ) : (
          <motion.article
            aria-label={`${bill.name}, ${formatMoney(bill.amount, currency)}, ${dueLabel(daysUntil)}`}
            onPointerMove={onPointerMove}
            onPointerLeave={resetTilt}
            style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 900 }}
            animate={float ? { y: [0, -amp, 0], rotate: [-sway, sway, -sway] } : { y: 0, rotate: 0 }}
            transition={
              float
                ? {
                    y: { duration: dur, repeat: Infinity, ease: "easeInOut", delay },
                    rotate: { duration: dur * 1.45, repeat: Infinity, ease: "easeInOut", delay },
                  }
                : { duration: 0.3 }
            }
            className={`glass flex flex-col gap-3 rounded-2xl border p-4 backdrop-blur-md sm:flex-row sm:items-center ${tone}`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <SpiritIcon mood={mood} className={spectral ? "h-12 w-12" : "h-10 w-10 opacity-80"} />
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-bone">{bill.name}</h3>
                <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-zinc-300">
                  <CategoryIcon category={bill.category} className="h-3.5 w-3.5 text-zinc-400" />
                  {bill.category} · {bill.kind === "subscription" ? "Recurring monthly" : "One-time"} · {formatDate(bill.dueDate)}
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <Chip tone={overdue ? "blood" : item.dueSoon ? "phantom" : "zinc"}>{dueLabel(daysUntil)}</Chip>
                  {overBudget && <Chip tone="blood">Pushes you over budget</Chip>}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <span className="text-xl font-bold tabular-nums text-bone">{formatMoney(bill.amount, currency)}</span>
              <div className="flex flex-wrap gap-2">
                <button
                  ref={editBtn}
                  type="button"
                  disabled={!!banishing}
                  onClick={() => setEditing(true)}
                  aria-label={`Edit ${bill.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-600 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-phantom-soft hover:text-phantom-soft disabled:opacity-60"
                >
                  <Pencil aria-hidden className="h-4 w-4" /> Edit
                </button>
                <button
                  type="button"
                  disabled={!!banishing}
                  onClick={() => banish("paid")}
                  aria-label={`Exorcise ${bill.name}: mark as paid`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-ecto px-3 py-2 text-sm font-semibold text-obsidian shadow-[0_0_16px_-2px_rgba(16,185,129,0.6)] transition hover:brightness-110 disabled:opacity-60"
                >
                  <Flame aria-hidden className="h-4 w-4" /> Exorcise
                </button>
                {bill.kind === "subscription" && (
                  <button
                    type="button"
                    disabled={!!banishing}
                    onClick={() => banish("cancelled")}
                    aria-label={`Sever ${bill.name}: cancel subscription`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-600 px-3 py-2 text-sm font-semibold text-zinc-300 transition hover:border-blood hover:text-rose-400 disabled:opacity-60"
                  >
                    <Scissors aria-hidden className="h-4 w-4" /> Cancel
                  </button>
                )}
              </div>
            </div>
          </motion.article>
        )}
      </motion.div>
      {banishing && <ExorcismBurst outcome={banishing} />}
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
