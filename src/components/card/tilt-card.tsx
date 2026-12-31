"use client";

import { useRef, type PointerEvent } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import type { CardTheme } from "@/lib/types";
import { useBank } from "@/store/bank";
import { CardBack, CardFace } from "./card-face";

const spring = { stiffness: 220, damping: 22, mass: 0.7 };

/** Tilts toward the pointer or finger, and flips to show the demo details. */
export function TiltCard({
  theme, name, frozen, flipped, onFlip,
}: { theme: CardTheme; name: string; frozen: boolean; flipped: boolean; onFlip: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const system = useReducedMotion();
  const reduced = useBank((s) => s.settings.reduceMotion) || system;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [11, -11]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-14, 14]), spring);
  const glareX = useTransform(px, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(py, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.2), transparent 55%)`;

  const move = (e: PointerEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
  };
  const rest = () => { px.set(0.5); py.set(0.5); };

  return (
    <button
      ref={ref} type="button" onClick={onFlip} onPointerMove={move} onPointerLeave={rest} onPointerUp={rest} onPointerCancel={rest}
      aria-label={flipped ? "Show card front" : "Show demo card details"}
      data-testid="card"
      className="block w-full touch-pan-y rounded-[22px] text-left outline-none perspective-[1100px] focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <motion.div className="transform-3d" style={{ rotateX, rotateY }} whileTap={{ scale: 0.985 }}>
        <motion.div
          className="relative transform-3d" animate={{ rotateY: flipped ? 180 : 0 }}
          initial={false} transition={{ type: "spring", stiffness: 170, damping: 24 }}
        >
          <div className="backface-hidden"><CardFace theme={theme} name={name} frozen={frozen} /></div>
          <div className="absolute inset-0 rotate-y-180 backface-hidden" aria-hidden={!flipped}><CardBack theme={theme} name={name} /></div>
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[22px]" style={{ background: glare }} />
        </motion.div>
      </motion.div>
    </button>
  );
}
