"use client";

import { useState } from "react";
import { arc, pie, type PieArcDatum } from "d3-shape";
import { AnimatePresence, motion } from "framer-motion";
import { useMasked } from "@/hooks/use-portfolio";
import { formatPercent } from "@/lib/money";
import type { Portfolio } from "@/lib/portfolio";
import { cn } from "@/lib/utils";

type Slice = Portfolio["allocation"][number];
const SIZE = 220;
const shape = arc<PieArcDatum<Slice>>().innerRadius(76).outerRadius(103).cornerRadius(4);
const color = (id: Slice["id"]) => `var(--series-${id})`;

export function AllocationDonut({ slices, total }: { slices: Slice[]; total: number }) {
  const [active, setActive] = useState<Slice["id"] | null>(null);
  const { show } = useMasked();
  const arcs = pie<Slice>().value((s) => s.value).sort(null).padAngle(0.02)(slices);
  const shown = slices.find((s) => s.id === active);

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[220px_1fr] sm:gap-10">
      <div className="relative mx-auto size-[220px]">
        <svg viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`} className="size-full" aria-hidden>
          {arcs.map((a) => {
            const on = active === a.data.id;
            return (
              <motion.path
                key={a.data.id} fill={color(a.data.id)} className="cursor-pointer"
                d={shape(a) ?? ""} style={{ transformBox: "view-box", originX: "50%", originY: "50%" }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: active && !on ? 0.35 : 1, scale: on ? 1.05 : 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setActive(a.data.id)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                onClick={() => setActive(on ? null : a.data.id)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active ?? "all"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.12 }}>
              <p className="figure text-[22px]">{show(shown?.value ?? total)}</p>
              <p className="max-w-[120px] text-[13px] leading-tight text-muted-foreground">{shown?.label ?? "Total value"}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <ul className="grid">
        {slices.map((s) => (
          <li key={s.id}>
            <button
              type="button" aria-pressed={active === s.id} onClick={() => setActive(active === s.id ? null : s.id)}
              className={cn("-mx-2 flex min-h-11 w-[calc(100%+16px)] items-center gap-3 rounded-xl px-2 text-left text-[15px] outline-none hover:bg-muted focus-visible:bg-muted", active === s.id && "bg-muted")}
            >
              <span className="size-3 shrink-0 rounded-[4px]" style={{ backgroundColor: color(s.id) }} />
              <span className="flex-1 font-medium">{s.label}</span>
              <span className="text-muted-foreground tabular-nums">{show(s.value)}</span>
              <span className="w-15 text-right font-semibold tabular-nums">{formatPercent(total ? s.value / total : 0)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
