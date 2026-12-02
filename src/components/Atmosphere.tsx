"use client";

import { motion } from "framer-motion";
import { Ghost } from "lucide-react";
import type { HauntLevel } from "@/lib/types";

const TINT: Record<HauntLevel, string> = {
  calm: "16 185 129", // emerald mist
  uneasy: "168 85 247", // violet aura
  possessed: "225 29 72", // crimson
};

/** Overhead spotlight: a soft pool of light plus a faint cone falling from the top edge. */
const spotlight = (rgb: string) =>
  [
    `radial-gradient(ellipse 75% 55% at 50% -8%, rgb(${rgb} / 0.32), transparent 70%)`,
    `conic-gradient(from 180deg at 50% -6%, rgb(${rgb} / 0.1), transparent 16deg, transparent 344deg, rgb(${rgb} / 0.1))`,
  ].join(", ");

const GHOSTS = [
  { left: "6%", top: "18%", size: 40, delay: "0s", dur: "11s" },
  { left: "88%", top: "30%", size: 56, delay: "-3s", dur: "13s" },
  { left: "75%", top: "75%", size: 32, delay: "-6s", dur: "10s" },
  { left: "14%", top: "70%", size: 48, delay: "-8s", dur: "14s" },
];

/**
 * Decorative environment, all `aria-hidden` and behind the content:
 * level-tinted spotlight, two layers of drifting mist, a crimson edge vignette
 * while Possessed, wandering ghosts, and a film-grain overlay.
 */
export function Atmosphere({ level }: { level: HauntLevel }) {
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {(Object.keys(TINT) as HauntLevel[]).map((l) => (
          <motion.div
            key={l}
            className="animate-spotlight absolute -inset-x-[6%] inset-y-0"
            style={{ background: spotlight(TINT[l]) }}
            initial={false}
            animate={{ opacity: l === level ? 1 : 0 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          />
        ))}

        <div
          className="animate-mist-a absolute -inset-x-[20%] bottom-0 h-3/5"
          style={{
            background:
              "radial-gradient(ellipse 42% 32% at 22% 72%, rgb(190 180 225 / 0.1), transparent), radial-gradient(ellipse 36% 26% at 72% 86%, rgb(255 255 255 / 0.05), transparent)",
          }}
        />
        <div
          className="animate-mist-b absolute -inset-x-[20%] bottom-0 h-1/2"
          style={{
            background:
              "radial-gradient(ellipse 40% 30% at 68% 74%, rgb(126 34 206 / 0.14), transparent), radial-gradient(ellipse 32% 24% at 18% 90%, rgb(190 180 225 / 0.08), transparent)",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-obsidian/80 to-transparent" />

        {GHOSTS.map((g, i) => (
          <Ghost
            key={i}
            className="animate-ghost-float absolute text-bone/[0.06]"
            style={{ left: g.left, top: g.top, width: g.size, height: g.size, animationDelay: g.delay, animationDuration: g.dur }}
          />
        ))}

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.65)_100%)]" />

        {/* Pulsing crimson edges, only while Possessed. */}
        <motion.div
          className="absolute inset-0"
          initial={false}
          animate={{ opacity: level === "possessed" ? 1 : 0 }}
          transition={{ duration: 1.2 }}
        >
          <div
            className="animate-vignette absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 42%, rgb(225 29 72 / 0.22) 78%, rgb(225 29 72 / 0.5) 100%)",
            }}
          />
        </motion.div>
      </div>

      {/* Grain sits above everything, at a strength that does not touch text contrast. */}
      <div aria-hidden className="bg-grain pointer-events-none fixed inset-0 z-30 opacity-[0.05]" />
    </>
  );
}
