"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatRaw } from "@/lib/money";
import { cn } from "@/lib/utils";

type Widths = { digit: number; comma: number; dot: number; dollar: number };

/** Geist semibold advances in em. Replaced by real measurements once mounted. */
const FALLBACK: Widths = { digit: 0.6, comma: 0.25, dot: 0.25, dollar: 0.62 };
const spring = { type: "spring", stiffness: 520, damping: 38, mass: 0.8 } as const;

interface Glyph { key: string; char: string; x: number; width: number }

function layout(text: string, w: Widths): { glyphs: Glyph[]; total: number } {
  const wholeDigits = (text.split(".")[0].match(/\d/g) ?? []).length;
  let digit = 0;
  let x = 0;
  const glyphs = [...text].map((char) => {
    const isDigit = /\d/.test(char);
    const width = isDigit ? w.digit : char === "," ? w.comma : char === "." ? w.dot : w.dollar;
    // Separators are keyed by their distance from the decimal point, so they
    // slide along the number instead of popping in and out.
    const key = isDigit
      ? `d${digit}-${char}`
      : char === "," ? `c${wholeDigits - digit}` : char === "." ? "dot" : "dollar";
    if (isDigit) digit++;
    const glyph = { key, char, x, width };
    x += width;
    return glyph;
  });
  return { glyphs, total: x };
}

/**
 * Amount display where each digit springs into place and the whole figure
 * scales down to fit as it grows.
 */
export function RollingAmount({
  raw, maxSize = 112, className,
}: { raw: string; maxSize?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);
  const [available, setAvailable] = useState(320);
  const [widths, setWidths] = useState(FALLBACK);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(el);
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive || !ruler.current) return;
      const [digit, comma, dot, dollar] = [...ruler.current.children].map(
        (c) => (c as HTMLElement).getBoundingClientRect().width / 100,
      );
      if (digit) setWidths({ digit, comma, dot, dollar });
    });
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, []);

  const text = formatRaw(raw);
  const { glyphs, total } = layout(text, widths);
  const size = Math.min(maxSize, available / total);

  return (
    <div ref={box} className={cn("relative w-full", className)} style={{ height: maxSize * 1.1 }}>
      <span className="sr-only" role="status" data-testid="amount">{text}</span>
      <span ref={ruler} aria-hidden className="figure invisible absolute text-[100px] whitespace-pre" style={{ letterSpacing: "-0.035em" }}>
        <span className="inline-block">0</span>
        <span className="inline-block">,</span>
        <span className="inline-block">.</span>
        <span className="inline-block">$</span>
      </span>
      <motion.div
        aria-hidden
        className="figure absolute top-1/2 left-1/2 leading-none"
        style={{ fontSize: maxSize, letterSpacing: "-0.035em", height: "1em", y: "-50%", originX: 0 }}
        initial={false}
        animate={{ scale: size / maxSize, x: (-total * size) / 2 }}
        transition={spring}
      >
        <AnimatePresence initial={false}>
          {glyphs.map((g) => (
            <motion.span
              key={g.key}
              className="absolute top-0 left-0"
              initial={{ x: g.x * maxSize, y: "42%", opacity: 0, scale: 0.6 }}
              animate={{ x: g.x * maxSize, y: "0%", opacity: 1, scale: 1 }}
              exit={{ y: "34%", opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
              transition={spring}
            >
              {g.char}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
