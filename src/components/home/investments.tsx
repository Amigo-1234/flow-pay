"use client";

import { useState } from "react";
import Link from "next/link";
import { AssetLogo } from "@/components/app/asset-logo";
import { rowClass } from "@/components/app/asset-row";
import { Change } from "@/components/app/change";
import { SectionTitle } from "@/components/app/screen";
import { Sparkline } from "@/components/charts/sparkline";
import { Button } from "@/components/ui/button";
import { useMasked, usePortfolio } from "@/hooks/use-portfolio";
import { categories, mustAsset, type CategoryId } from "@/lib/market/assets";
import { formatUnits } from "@/lib/money";
import type { Valued } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { useUi } from "@/store/ui";

export type Basis = "total" | "today";

export function HoldingRow({ holding: h, basis }: { holding: Valued; basis: Basis }) {
  const a = mustAsset(h.assetId);
  const { show } = useMasked();
  const ratio = basis === "total" ? h.gainRatio : h.dayRatio;
  return (
    <Link href={`/asset/${h.assetId}`} className={rowClass} data-testid="holding">
      <AssetLogo assetId={h.assetId} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[16px] leading-tight font-semibold">{a.name}</span>
        <span className="block truncate text-[14px] text-muted-foreground tabular-nums">{formatUnits(h.units)} {a.symbol}</span>
      </span>
      <Sparkline assetId={h.assetId} since={basis === "total" ? h.firstBought : undefined} positive={ratio >= 0} className="w-11 sm:w-14" />
      <span className="min-w-[84px] shrink-0 text-right">
        <span className="block text-[16px] font-semibold tabular-nums">{show(h.value)}</span>
        <Change ratio={ratio} className="text-[14px]" />
      </span>
    </Link>
  );
}

/** Switches rows between return since purchase and today's move. */
export function BasisToggle({ basis, onChange }: { basis: Basis; onChange: (b: Basis) => void }) {
  return (
    <button
      type="button" onClick={() => onChange(basis === "total" ? "today" : "total")}
      aria-label={`Showing ${basis === "total" ? "total return" : "today's return"}. Switch.`}
      className="press h-9 rounded-full border bg-card px-3.5 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {basis === "total" ? "Total return" : "Today"}
    </button>
  );
}

export function Investments() {
  const { holdings } = usePortfolio();
  const { show } = useMasked();
  const setUi = useUi((s) => s.set);
  const [basis, setBasis] = useState<Basis>("total");
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const owned = categories.filter((c) => holdings.some((h) => mustAsset(h.assetId).category === c.id));
  const chosen = owned.some((c) => c.id === filter) ? filter : "all";
  const groups = owned.filter((c) => chosen === "all" || c.id === chosen);

  return (
    <section aria-labelledby="investments">
      <SectionTitle id="investments" action={holdings.length ? <BasisToggle basis={basis} onChange={setBasis} /> : null}>My Investments</SectionTitle>
      {holdings.length === 0 ? (
        <div className="panel mt-3 p-6">
          <p className="text-[18px] font-bold">Your first investment starts here</p>
          <p className="mt-1 text-[15px] text-muted-foreground">Start with as little as $1.00 of practice funds.</p>
          <Button size="md" className="mt-4" onClick={() => setUi({ flow: { type: "order", side: "buy" } })}>Choose an investment</Button>
        </div>
      ) : (
        <>
          <div role="radiogroup" aria-label="Category" className="no-scrollbar -mx-5 mt-2 flex gap-2 overflow-x-auto px-5 py-1 lg:mx-0 lg:flex-wrap lg:px-0">
            {[{ id: "all" as const, label: "All" }, ...owned].map((c) => (
              <button
                key={c.id} type="button" role="radio" aria-checked={chosen === c.id} onClick={() => setFilter(c.id)}
                className={cn(
                  "press h-9 shrink-0 rounded-full px-4 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  chosen === c.id ? "bg-foreground text-background" : "bg-secondary text-muted-foreground",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          {groups.map((c) => {
            const items = holdings.filter((h) => mustAsset(h.assetId).category === c.id);
            return (
              <div key={c.id} className="panel mt-3 px-4 pt-3.5 pb-1.5">
                <div className="flex justify-between text-[14px] font-semibold text-muted-foreground">
                  <h3>{c.label}</h3>
                  <span className="tabular-nums">{show(items.reduce((n, h) => n + h.value, 0))}</span>
                </div>
                {items.map((h) => <HoldingRow key={h.assetId} holding={h} basis={basis} />)}
              </div>
            );
          })}
        </>
      )}
    </section>
  );
}
