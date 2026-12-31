"use client";

import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { formatMoney, type Cents } from "@/lib/money";
import { useBank } from "@/store/bank";

/** Counts from the previous value to the next one. */
export function CountingMoney({ cents, className }: { cents: Cents; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(cents);
  const system = useReducedMotion();
  const reduced = useBank((s) => s.settings.reduceMotion) || system;

  useEffect(() => {
    const el = ref.current;
    if (!el || shown.current === cents) return;
    const controls = animate(shown.current, cents, {
      duration: reduced ? 0 : 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        shown.current = Math.round(v);
        el.textContent = formatMoney(shown.current);
      },
      onComplete: () => {
        shown.current = cents;
        el.textContent = formatMoney(cents);
      },
    });
    return () => controls.stop();
  }, [cents, reduced]);

  // The effect owns the text after mount, so React must not rewrite it.
  return <span ref={ref} className={className} suppressHydrationWarning>{useInitial(formatMoney(cents))}</span>;
}

function useInitial(text: string) {
  const initial = useRef(text);
  // eslint-disable-next-line react-hooks/refs -- intentionally frozen at first render
  return initial.current;
}
