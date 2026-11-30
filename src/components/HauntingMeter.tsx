"use client";

import { motion } from "framer-motion";
import { HAUNT } from "@/lib/haunt";
import { POSSESSED_AT, UNEASY_AT } from "@/lib/ledger";
import type { HauntLevel } from "@/lib/types";

export function HauntingMeter({ ratio, level }: { ratio: number; level: HauntLevel }) {
  const pct = Math.min(100, Math.round((Number.isFinite(ratio) ? ratio : 1) * 100));
  const shown = Number.isFinite(ratio) ? `${Math.round(ratio * 100)}%` : "over limit";
  const h = HAUNT[level];

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-sm text-zinc-400">Haunting Level</span>
        <span className={`font-gothic text-xl font-extrabold ${h.text} ${level === "possessed" ? "animate-flicker" : ""}`}>
          {h.label}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Haunting level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${h.label}, ${shown} of budget`}
        className="relative h-4 overflow-hidden rounded-full bg-zinc-900 ring-1 ring-zinc-700"
      >
        <motion.div
          className={`h-full rounded-full ${h.bar} shadow-[0_0_14px_currentColor] ${h.text}`}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
        />
        {[UNEASY_AT, POSSESSED_AT].map((t) => (
          <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-bone/40" style={{ left: `${t * 100}%` }} />
        ))}
      </div>
      <div aria-hidden className="relative mt-1 h-4 text-[10px] uppercase tracking-wider text-zinc-500">
        <span className="absolute left-0">Calm</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${UNEASY_AT * 100}%` }}>Uneasy</span>
        <span className="absolute right-0">Possessed</span>
      </div>
      <p className="mt-1 text-sm italic text-zinc-400">{h.blurb}</p>
    </div>
  );
}
