"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { ScreenTitle } from "@/components/app/screen";
import { SearchField } from "@/components/app/search-field";
import { Sheet } from "@/components/app/sheet";
import { kindLabel, subtitleOf, titleOf } from "@/components/app/transaction-parts";
import { TransactionRow } from "@/components/app/transaction-row";
import { Button } from "@/components/ui/button";
import { dayKey, dayLabel, daysAgo } from "@/lib/dates";
import { getAsset } from "@/lib/market/assets";
import { formatMoney } from "@/lib/money";
import { brand } from "@/config/brand";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";

const filters = {
  all: { label: "All activity", test: () => true },
  deposits: { label: "Deposits", test: (t: Transaction) => t.kind === "deposit" },
  withdrawals: { label: "Withdrawals", test: (t: Transaction) => t.kind === "withdrawal" },
  purchases: { label: "Purchases", test: (t: Transaction) => t.kind === "buy" },
  sales: { label: "Sales", test: (t: Transaction) => t.kind === "sell" },
  dividends: { label: "Dividends and interest", test: (t: Transaction) => t.kind === "dividend" || t.kind === "interest" },
  returns: { label: "Investment returns", test: (t: Transaction) => ["dividend", "interest", "sell"].includes(t.kind) },
  transfers: { label: "Portfolio transfers", test: (t: Transaction) => t.kind === "transfer" },
} as const;
type Filter = keyof typeof filters;

/** Days for the past week, then whole months. */
function group(t: Transaction) {
  if (daysAgo(t.createdAt) < 7) return { key: dayKey(t.createdAt), label: dayLabel(t.createdAt), dated: false };
  const d = new Date(t.createdAt);
  return {
    key: new Date(d.getFullYear(), d.getMonth(), 1).getTime() - 1,
    label: d.toLocaleDateString(brand.locale, { month: "long", year: "numeric" }),
    dated: true,
  };
}

export function ActivityScreen() {
  const transactions = useAccount((s) => s.transactions);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [filtering, setFiltering] = useState(false);
  const search = useDeferredValue(query.trim().toLowerCase());

  const groups = useMemo(() => {
    const map = new Map<number, { label: string; dated: boolean; items: Transaction[] }>();
    for (const t of transactions) {
      if (!filters[filter].test(t)) continue;
      const text = `${titleOf(t)} ${subtitleOf(t)} ${kindLabel[t.kind]} ${getAsset(t.assetId)?.symbol ?? ""} ${t.reference} ${t.account ?? ""} ${formatMoney(t.amount)}`.toLowerCase();
      if (search && !text.includes(search)) continue;
      const g = group(t);
      const entry = map.get(g.key) ?? { label: g.label, dated: g.dated, items: [] };
      entry.items.push(t);
      map.set(g.key, entry);
    }
    return [...map].sort((a, b) => b[0] - a[0]);
  }, [transactions, filter, search]);

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-2xl">
      <ScreenTitle>Activity</ScreenTitle>
      <div className="sticky top-(--bar-top) z-20 -mx-5 flex gap-2 bg-background px-5 py-2">
        <SearchField value={query} onChange={setQuery} placeholder="Search activity" label="Search activity" />
        <button
          type="button" onClick={() => setFiltering(true)} aria-label={`Filter, showing ${filters[filter].label}`}
          className={cn("press grid size-13 shrink-0 place-items-center rounded-2xl border outline-none focus-visible:ring-2 focus-visible:ring-ring", filter === "all" ? "bg-card" : "border-transparent bg-primary text-primary-foreground")}
        >
          <SlidersHorizontal className="size-5" />
        </button>
      </div>
      {filter !== "all" ? (
        <button type="button" onClick={() => setFilter("all")} className="press mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-secondary px-4 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {filters[filter].label} <X className="size-4" aria-label="Clear filter" />
        </button>
      ) : null}

      {groups.length ? groups.map(([key, g]) => (
        <section key={key} aria-label={g.label} className="mt-5">
          <h2 className="mb-1 text-[15px] font-semibold text-muted-foreground">{g.label}</h2>
          {g.items.map((t) => <TransactionRow key={t.id} t={t} showDate={g.dated} />)}
        </section>
      )) : (
        <div className="py-16 text-center">
          <p className="text-[18px] font-bold">{transactions.length ? "No matches" : "No activity yet"}</p>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {transactions.length ? "Try a different search or filter." : "Deposits, trades and income will appear here."}
          </p>
          {transactions.length ? (
            <Button size="md" variant="secondary" className="mt-5" onClick={() => { setQuery(""); setFilter("all"); }}>Show everything</Button>
          ) : null}
        </div>
      )}

      <Sheet open={filtering} onClose={() => setFiltering(false)} title="Show">
        <div role="radiogroup" aria-label="Filter activity" className="mt-3">
          {(Object.keys(filters) as Filter[]).map((key) => (
            <button
              key={key} type="button" role="radio" aria-checked={filter === key} onClick={() => { setFilter(key); setFiltering(false); }}
              className="-mx-3 flex h-13 w-[calc(100%+24px)] items-center justify-between rounded-2xl px-3 text-[17px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted active:bg-muted"
            >
              {filters[key].label}
              <span className="flex items-center gap-3 font-normal text-muted-foreground tabular-nums">
                {transactions.filter(filters[key].test).length}
                <Check className={cn("size-5 text-foreground", filter !== key && "opacity-0")} strokeWidth={3} />
              </span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}
