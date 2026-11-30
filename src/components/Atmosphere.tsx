"use client";

import { motion } from "framer-motion";
import { Ghost } from "lucide-react";
import type { HauntLevel } from "@/lib/types";

const GLOWS: Record<HauntLevel, string> = {
  calm: "radial-gradient(ellipse at 50% -10%, rgba(16,185,129,0.22), transparent 60%)",
  uneasy: "radial-gradient(ellipse at 50% -10%, rgba(126,34,206,0.35), transparent 60%)",
  possessed: "radial-gradient(ellipse at 50% -10%, rgba(225,29,72,0.4), transparent 60%)",
};

const GHOSTS = [
  { left: "6%", top: "18%", size: 40, delay: "0s", dur: "11s" },
  { left: "88%", top: "30%", size: 56, delay: "-3s", dur: "13s" },
  { left: "75%", top: "75%", size: 32, delay: "-6s", dur: "10s" },
  { left: "14%", top: "70%", size: 48, delay: "-8s", dur: "14s" },
];

/** Decorative background: level-tinted glow, drifting fog and wandering ghosts. */
export function Atmosphere({ level }: { level: HauntLevel }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      {(Object.keys(GLOWS) as HauntLevel[]).map((l) => (
        <motion.div
          key={l}
          className="absolute inset-0"
          style={{ background: GLOWS[l] }}
          initial={false}
          animate={{ opacity: l === level ? 1 : 0 }}
          transition={{ duration: 1.2 }}
        />
      ))}
      <div className="animate-fog absolute -inset-x-[10%] bottom-0 h-1/2 bg-gradient-to-t from-phantom/15 via-phantom/5 to-transparent blur-2xl" />
      {GHOSTS.map((g, i) => (
        <Ghost
          key={i}
          className="animate-ghost-float absolute text-bone/[0.06]"
          style={{ left: g.left, top: g.top, width: g.size, height: g.size, animationDelay: g.delay, animationDuration: g.dur }}
        />
      ))}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.65)_100%)]" />
    </div>
  );
}
