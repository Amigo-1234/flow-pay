"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { shortDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { spendingFrom, useBank } from "@/store/bank";

export function Spending() {
  const transactions = useBank((s) => s.transactions);
  const hidden = useBank((s) => s.balanceHidden);
  const [now] = useState(() => Date.now());
  const { total, days, categories } = useMemo(() => spendingFrom(transactions, now), [transactions, now]);
  const [picked, setPicked] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const activeIndex = hovered ?? picked;
  const active = activeIndex === null ? null : days[activeIndex];
  const peak = Math.max(...days.map((d) => d.total), 1);
  const show = (cents: number) => (hidden ? "••••" : formatMoney(cents));

  return (
    <section aria-labelledby="spending">
      <h2 id="spending" className="text-[20px] font-bold tracking-tight">Monthly spending</h2>
      <p className="figure mt-2 text-[34px] leading-tight" data-testid="spending-total">{show(active ? active.total : total)}</p>
      <p className="text-[15px] text-muted-foreground" role="status">{active ? shortDate(active.day) : "Last 30 days"}</p>

      {total > 0 ? (
        <>
          <div className="mt-4 flex h-28 items-end" onPointerLeave={() => setHovered(null)}>
            {days.map((d, i) => (
              <button
                key={d.day} type="button"
                aria-label={`${shortDate(d.day)}, ${hidden ? "amount hidden" : formatMoney(d.total)}`}
                aria-pressed={picked === i}
                tabIndex={d.total ? 0 : -1}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(i)}
                onClick={() => setPicked(picked === i ? null : i)}
                className="group flex h-full min-w-0 flex-1 items-end px-px outline-none"
              >
                <motion.span
                  className={cn(
                    "w-full rounded-t-[4px] transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring",
                    d.total === 0 ? "bg-input"
                    : activeIndex === null || activeIndex === i ? "bg-brand" : "bg-brand/35",
                  )}
                  initial={{ height: 3 }}
                  animate={{ height: d.total ? `${Math.max(6, (d.total / peak) * 100)}%` : 3 }}
                  transition={{ delay: i * 0.012, type: "spring", stiffness: 260, damping: 30 }}
                />
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[13px] text-muted-foreground">
            <span>{shortDate(days[0].day)}</span><span>Today</span>
          </div>
          <ul className="mt-5 grid gap-3.5">
            {categories.map((c) => (
              <li key={c.name}>
                <div className="flex justify-between text-[15px]">
                  <span className="font-medium">{c.name}</span>
                  <span className="font-semibold tabular-nums">{show(c.amount)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <motion.div
                    className="h-full origin-left rounded-full bg-brand"
                    initial={{ scaleX: 0 }} animate={{ scaleX: c.amount / categories[0].amount }}
                    transition={{ type: "spring", stiffness: 160, damping: 28 }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-4 text-[15px] text-muted-foreground">Payments and card purchases will show up here.</p>
      )}
    </section>
  );
}
