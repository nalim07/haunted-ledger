"use client";

import { motion } from "framer-motion";
import type { BanishKind } from "@/lib/types";

const PALETTE: Record<BanishKind, { core: string; mid: string; glow: string }> = {
  paid: { core: "#6ee7b7", mid: "#10b981", glow: "rgba(16,185,129,0.8)" },
  cancelled: { core: "#fda4af", mid: "#e11d48", glow: "rgba(225,29,72,0.8)" },
};

/** Marks between the rings: dot, chevron, dash, and ringed dot, repeated around the circle. */
const SIGILS = ["M0 -2.8 a2.8 2.8 0 1 0 0.01 0 z", "M-4 3 L0 -3 L4 3", "M0 -4 V4", "M0 -3.4 a3.4 3.4 0 1 0 0.01 0 M0 -1 a1 1 0 1 0 0.01 0"];
const SIGIL_COUNT = 12;
const RIM_SPARKS = 20;
const spin = { transformBox: "fill-box", transformOrigin: "center" } as const;

/** A fan of squares: each one a little smaller and turned further, alternating direction. */
const SQUARES = Array.from({ length: 9 }, (_, i) => ({
  half: 49 - i * 2.4,
  from: i * 10,
  turn: i % 2 ? -75 : 75,
}));

const WISPS = Array.from({ length: 14 }, (_, i) => ({
  x: ((i * 53) % 150) - 75,
  rise: 90 + ((i * 29) % 70),
  sway: (i % 2 ? 1 : -1) * (8 + ((i * 7) % 12)),
  delay: (i % 7) * 0.03,
  dur: 0.62 + ((i * 11) % 20) / 100,
  h: 18 + ((i * 13) % 16),
}));

const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2;
  const d = i % 2 ? 80 : 120;
  return { x: Math.round(Math.cos(a) * d), y: Math.round(Math.sin(a) * d) - 20, size: 3 + (i % 3) * 2 };
});

/**
 * The reward moment (850 ms): a flash, an expanding mystic shield of counter-rotating
 * rings and a fan of squares, soul wisps rising, and a few sparks. Never rendered under reduced motion, where the banish is instant.
 */
export function ExorcismBurst({ outcome = "paid" }: { outcome?: BanishKind }) {
  const c = PALETTE[outcome];

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <motion.div
        className="absolute h-40 w-40 rounded-full"
        style={{ background: `radial-gradient(circle, ${c.glow}, transparent 68%)` }}
        initial={{ scale: 0.2, opacity: 0.95 }}
        animate={{ scale: 2.4, opacity: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      />

      <motion.svg
        viewBox="-100 -100 200 200"
        className="absolute h-72 w-72 sm:h-80 sm:w-80"
        style={{ color: c.core, filter: `drop-shadow(0 0 3px ${c.glow}) drop-shadow(0 0 14px ${c.glow})` }}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ scale: 0.35, opacity: 0 }}
        animate={{ scale: [0.35, 1.05, 1.1, 1.4], opacity: [0, 1, 1, 0] }}
        transition={{ duration: 0.85, times: [0, 0.3, 0.65, 1], ease: "easeOut" }}
      >
        {/* Outer shield: bold ring, dense inscription band, and sparks riding the rim. */}
        <motion.g style={spin} initial={{ rotate: 0 }} animate={{ rotate: 150 }} transition={{ duration: 0.85, ease: "easeOut" }}>
          <circle r="96" strokeWidth="3.4" />
          <circle r="90" strokeWidth="1.6" />
          <circle r="84" strokeWidth="6" strokeDasharray="3 1.4 1 1.4 6 1.4 1.5 1.4" opacity="0.75" />
          <circle r="77.5" strokeWidth="1.4" />
          {Array.from({ length: RIM_SPARKS }, (_, i) => (
            <circle
              key={i}
              r={i % 5 === 0 ? 2.8 : 1.6}
              cx="0"
              cy="-96"
              fill="currentColor"
              stroke="none"
              transform={`rotate(${(i * 360) / RIM_SPARKS + 9})`}
            />
          ))}
        </motion.g>

        {/* Middle ring turns the other way and carries the sigils. */}
        <motion.g style={spin} initial={{ rotate: 0 }} animate={{ rotate: -120 }} transition={{ duration: 0.85, ease: "easeOut" }}>
          <circle r="72" strokeWidth="2.2" />
          <circle r="63.5" strokeWidth="1.4" strokeDasharray="3 4" opacity="0.8" />
          {Array.from({ length: SIGIL_COUNT }, (_, i) => (
            <g key={i} transform={`rotate(${(i * 360) / SIGIL_COUNT}) translate(0 -67.7)`}>
              <path d={SIGILS[i % SIGILS.length]} strokeWidth="1.9" />
            </g>
          ))}
        </motion.g>

        {/* A fan of squares, each turning its own way. */}
        {SQUARES.map((q, i) => (
          <motion.rect
            key={i}
            x={-q.half}
            y={-q.half}
            width={q.half * 2}
            height={q.half * 2}
            strokeWidth="1.9"
            opacity={0.95 - i * 0.04}
            style={spin}
            initial={{ rotate: q.from }}
            animate={{ rotate: q.from + q.turn }}
            transition={{ duration: 0.85, ease: "easeOut" }}
          />
        ))}

        {/* Core: cog ring, spokes, and a glowing heart. */}
        <motion.g style={spin} initial={{ rotate: 0 }} animate={{ rotate: 90 }} transition={{ duration: 0.85, ease: "easeOut" }}>
          <circle r="26" strokeWidth="2.2" />
          <circle r="21" strokeWidth="5" strokeDasharray="2.4 2.4" opacity="0.8" />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0 -10 V-16" strokeWidth="1.6" transform={`rotate(${i * 30})`} />
          ))}
          <circle r="9" strokeWidth="2.4" fill="currentColor" fillOpacity="0.4" />
          <circle r="3.2" fill="currentColor" stroke="none" />
        </motion.g>
      </motion.svg>

      {WISPS.map((w, i) => (
        <motion.span
          key={`w${i}`}
          className="absolute rounded-full blur-[1px]"
          style={{
            width: 6,
            height: w.h,
            background: `linear-gradient(to top, transparent, ${c.mid}, ${c.core})`,
            boxShadow: `0 0 10px ${c.glow}`,
          }}
          initial={{ x: w.x, y: 14, opacity: 0, scaleY: 0.6 }}
          animate={{ x: [w.x, w.x + w.sway, w.x - w.sway / 2], y: -w.rise, opacity: [0, 0.95, 0], scaleY: [0.6, 1.2, 0.8] }}
          transition={{ duration: w.dur, delay: w.delay, ease: "easeOut" }}
        />
      ))}

      {SPARKS.map((s, i) => (
        <motion.span
          key={`s${i}`}
          className="absolute rounded-full"
          style={{ width: s.size, height: s.size, background: c.core, boxShadow: `0 0 10px ${c.glow}` }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: s.x, y: s.y, opacity: 0, scale: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
