"use client";

import { motion } from "framer-motion";
import { HAUNT } from "@/lib/haunt";
import { POSSESSED_AT, UNEASY_AT } from "@/lib/ledger";
import type { HauntLevel } from "@/lib/types";

const EMBERS = Array.from({ length: 9 }, (_, i) => ({
  at: (i + 0.5) / 9,
  dx: ((i * 37) % 23) - 11,
  delay: (i * 0.41) % 1.8,
  size: 3 + (i % 3),
}));

/** Ornate gauge: glass tube, glowing liquid fill, filigree end caps, and embers when Possessed. */
export function HauntingMeter({ ratio, level }: { ratio: number; level: HauntLevel }) {
  const finite = Number.isFinite(ratio);
  const pct = Math.min(100, Math.round((finite ? ratio : 1) * 100));
  const shown = finite ? `${Math.round(ratio * 100)}%` : "Over limit";
  const h = HAUNT[level];
  const possessed = level === "possessed";

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Haunting Level</p>
          <p className={`font-gothic text-3xl font-extrabold ${h.text} ${possessed ? "animate-flicker" : ""}`}>{h.label}</p>
        </div>
        <p className={`font-gothic font-extrabold tabular-nums ${h.text} ${h.numeral} ${finite ? "text-5xl" : "text-3xl"}`}>
          {shown}
          {finite && <span className="ml-2 font-sans text-sm font-normal text-zinc-400 [text-shadow:none]">of budget</span>}
        </p>
      </div>

      <div className="relative">
        {/* Embers rise off the liquid. Decorative, hidden under reduced motion. */}
        {possessed && (
          <div aria-hidden className="pointer-events-none absolute inset-x-3 -top-1 h-0">
            {EMBERS.map((e, i) => (
              <span
                key={i}
                className="ember absolute rounded-full bg-rose-300 shadow-[0_0_8px_rgba(251,113,133,0.95)]"
                style={{
                  left: `${e.at * pct}%`,
                  width: e.size,
                  height: e.size,
                  animationDelay: `${e.delay}s`,
                  ["--dx" as string]: `${e.dx}px`,
                }}
              />
            ))}
          </div>
        )}

        <div
          role="meter"
          aria-label="Haunting level"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-valuetext={`${h.label}, ${shown}${finite ? " of budget" : ""}`}
          className="relative h-7 rounded-full bg-gradient-to-b from-zinc-700 to-zinc-900 p-[3px] shadow-[0_1px_0_rgba(255,255,255,0.1),0_6px_14px_-4px_rgba(0,0,0,0.8)] ring-1 ring-zinc-600/70"
        >
          <div className="relative h-full overflow-hidden rounded-full bg-obsidian shadow-[inset_0_2px_6px_rgba(0,0,0,0.95)]">
            <motion.div
              className={`relative h-full rounded-full ${h.fill}`}
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 70, damping: 16 }}
            >
              <span
                aria-hidden
                className="animate-liquid absolute inset-0 rounded-full bg-[linear-gradient(110deg,transparent_0_38%,rgba(255,255,255,0.3)_50%,transparent_62%_100%)]"
              />
              <span aria-hidden className="absolute inset-x-2 top-[2px] h-[34%] rounded-full bg-white/25" />
            </motion.div>
            {[UNEASY_AT, POSSESSED_AT].map((t) => (
              <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-bone/50" style={{ left: `${t * 100}%` }} />
            ))}
          </div>

          {/* Halo bleeding outside the tube. */}
          <motion.div
            aria-hidden
            className={`pointer-events-none absolute inset-y-[3px] left-[3px] rounded-full opacity-60 blur-md ${h.bar}`}
            initial={false}
            animate={{ width: `calc(${pct / 100} * (100% - 6px))` }}
            transition={{ type: "spring", stiffness: 70, damping: 16 }}
          />
        </div>

        {/* Filigree end caps. */}
        {(["-left-2", "-right-2"] as const).map((pos, i) => (
          <svg
            key={pos}
            aria-hidden
            viewBox="0 0 16 28"
            className={`absolute top-1/2 h-7 w-4 -translate-y-1/2 text-zinc-400 ${pos} ${i ? "-scale-x-100" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <path d="M12 2 Q3 4 3 14 Q3 24 12 26" />
            <path d="M8 8 l3 6 -3 6" opacity="0.7" />
          </svg>
        ))}
      </div>

      <div aria-hidden className="relative mt-2 h-4 text-[10px] uppercase tracking-wider text-zinc-400">
        <span className="absolute left-0">Calm</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${UNEASY_AT * 100}%` }}>Uneasy</span>
        <span className="absolute right-0">Possessed</span>
      </div>
      <p className="mt-1 text-sm italic text-zinc-300">{h.blurb}</p>
    </div>
  );
}
