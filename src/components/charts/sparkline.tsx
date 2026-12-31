"use client";

import { useMemo } from "react";
import { curveMonotoneX, line } from "d3-shape";
import { priceSeries } from "@/lib/market/engine";
import { DAY } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";

const W = 64;
const H = 28;

/** Tiny price history. Coloured by the figure it sits beside. */
export function Sparkline({
  assetId, since, positive, className,
}: { assetId: string; since?: number; positive: boolean; className?: string }) {
  const epoch = useAccount((s) => s.epoch);
  const now = useUi((s) => s.chartNow);
  const d = useMemo(() => {
    const values = priceSeries(assetId, Math.min(since ?? now - DAY, now - 60_000), now, epoch, 28).map((p) => p.v);
    const low = Math.min(...values);
    const spread = Math.max(...values) - low || 1;
    return line<number>()
      .x((_, i) => (i / (values.length - 1)) * W)
      .y((v) => 2 + (1 - (v - low) / spread) * (H - 4))
      .curve(curveMonotoneX)(values) ?? "";
  }, [assetId, since, now, epoch]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className={cn("h-7 w-16 shrink-0 overflow-visible", positive ? "text-gain-line" : "text-loss-line", className)}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
