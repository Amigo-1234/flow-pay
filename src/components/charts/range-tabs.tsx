"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { haptic } from "@/hooks/use-haptics";
import { RANGES, type Range } from "@/lib/market/engine";
import { cn } from "@/lib/utils";

export function RangeTabs({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label="Timeframe" className="grid grid-cols-6">
      {RANGES.map((r) => (
        <button
          key={r} type="button" role="radio" aria-checked={value === r}
          onClick={() => { haptic(6); onChange(r); }}
          className={cn(
            "relative h-11 rounded-full text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
            value === r ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {value === r ? (
            <motion.span layoutId={id} className="absolute inset-x-1 inset-y-1.5 rounded-full bg-secondary" transition={{ type: "spring", stiffness: 480, damping: 38 }} />
          ) : null}
          <span className="relative">{r}</span>
        </button>
      ))}
    </div>
  );
}
