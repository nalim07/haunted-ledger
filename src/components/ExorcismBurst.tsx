"use client";

import { motion } from "framer-motion";

const PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = i % 2 ? 70 : 120;
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist) - 20,
    color: i % 3 === 0 ? "#10b981" : i % 3 === 1 ? "#a855f7" : "#e4e4e7",
    size: 4 + (i % 4) * 2,
  };
});

/** Spirits and sparks scattering from the banished card's centre. */
export function ExorcismBurst() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{ width: p.size, height: p.size, background: p.color, boxShadow: `0 0 10px ${p.color}` }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.2 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
