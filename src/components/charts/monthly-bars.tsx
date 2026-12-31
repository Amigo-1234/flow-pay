"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Change } from "@/components/app/change";
import { useMasked } from "@/hooks/use-portfolio";
import { formatSignedPercent } from "@/lib/money";
import type { MonthResult } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

const HALF = 62;

/** Gains rise from the line, losses hang below it. */
export function MonthlyBars({ months }: { months: MonthResult[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const { signed } = useMasked();
  const index = hovered ?? picked ?? months.length - 1;
  const month = months[index];
  if (!month) return <p className="py-6 text-[15px] text-muted-foreground">Your first month will appear here.</p>;
  const peak = Math.max(...months.map((m) => Math.abs(m.ratio)), 0.001);

  return (
    <div>
      <div role="status" className="flex items-baseline justify-between gap-3">
        <span className="text-[16px] font-semibold">{month.name}</span>
        <span className="flex items-baseline gap-2 text-[16px] font-semibold tabular-nums">
          {signed(month.change)} <Change ratio={month.ratio} />
        </span>
      </div>
      <div className="mt-5 flex" onPointerLeave={() => setHovered(null)}>
        {months.map((m, i) => {
          const h = Math.max(3, (Math.abs(m.ratio) / peak) * HALF);
          const up = m.ratio >= 0;
          return (
            <button
              key={m.key} type="button" aria-label={`${m.name}, ${formatSignedPercent(m.ratio)}`} aria-pressed={index === i}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)} onClick={() => setPicked(i)}
              className="group min-w-0 flex-1 outline-none"
            >
              <span className="relative block" style={{ height: HALF * 2 }}>
                <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
                <motion.span
                  className={cn(
                    "absolute left-1/2 w-[62%] max-w-7 -translate-x-1/2 transition-opacity group-focus-visible:ring-2 group-focus-visible:ring-ring",
                    up ? "bottom-1/2 rounded-t-[4px] bg-gain-line" : "top-1/2 rounded-b-[4px] bg-loss-line",
                    index !== i && "opacity-40",
                  )}
                  initial={{ height: 0 }} animate={{ height: h }}
                  transition={{ delay: i * 0.025, type: "spring", stiffness: 240, damping: 28 }}
                />
              </span>
              <span className={cn("mt-1 block text-[13px]", index === i ? "font-semibold" : "text-muted-foreground")}>{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
