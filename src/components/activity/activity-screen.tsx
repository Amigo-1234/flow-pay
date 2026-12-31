"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { ScreenTitle } from "@/components/app/screen";
import { Segmented } from "@/components/app/segmented";
import { Sheet } from "@/components/app/sheet";
import { TransactionRow } from "@/components/app/transaction-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dayKey, dayLabel } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { Requests } from "./requests";

const filters = {
  all: { label: "All", test: () => true },
  sent: { label: "Sent", test: (t: Transaction) => t.kind === "sent" },
  received: { label: "Received", test: (t: Transaction) => t.kind === "received" },
  pending: { label: "Pending", test: (t: Transaction) => t.status === "pending" },
  failed: { label: "Failed", test: (t: Transaction) => t.status === "failed" },
  withdrawals: { label: "Withdrawals", test: (t: Transaction) => t.kind === "withdrawal" },
  deposits: { label: "Deposits", test: (t: Transaction) => t.kind === "deposit" },
} as const;
type Filter = keyof typeof filters;

export function ActivityScreen() {
  const transactions = useBank((s) => s.transactions);
  const pendingRequests = useBank((s) => s.requests.filter((r) => r.status === "pending").length);
  const view = useUi((s) => s.activityView);
  const setUi = useUi((s) => s.set);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [filtering, setFiltering] = useState(false);
  const search = useDeferredValue(query.trim().toLowerCase());

  const groups = useMemo(() => {
    const map = new Map<number, Transaction[]>();
    for (const t of transactions) {
      if (!filters[filter].test(t)) continue;
      const haystack = `${t.title} $${t.username ?? ""} ${t.note ?? ""} ${t.reference} ${formatMoney(t.amount)} ${t.category ?? ""}`.toLowerCase();
      if (search && !haystack.includes(search)) continue;
      const key = dayKey(t.createdAt);
      map.set(key, [...(map.get(key) ?? []), t]);
    }
    return [...map].sort((a, b) => b[0] - a[0]);
  }, [transactions, filter, search]);

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-2xl">
      <ScreenTitle>Activity</ScreenTitle>
      <Segmented
        className="mt-4" label="Activity view" value={view} onChange={(activityView) => setUi({ activityView })}
        options={[{ value: "activity", label: "Transactions" }, { value: "requests", label: "Requests", badge: pendingRequests }]}
      />
      {view === "requests" ? <Requests /> : (
        <>
          <div className="sticky top-(--bar-top) z-20 -mx-5 mt-2 flex gap-2 bg-background px-5 py-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search transactions"
                autoComplete="off" className="rounded-full pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
              />
              {query ? (
                <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-full">
                  <X className="size-4.5" />
                </button>
              ) : null}
            </div>
            <button
              type="button" onClick={() => setFiltering(true)} aria-label={`Filter, showing ${filters[filter].label}`}
              className={cn(
                "press grid size-13 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === "all" ? "bg-muted" : "bg-foreground text-background",
              )}
            >
              <SlidersHorizontal className="size-5" />
            </button>
          </div>
          {filter !== "all" ? (
            <button type="button" onClick={() => setFilter("all")} className="press mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-4 text-[14px] font-semibold">
              {filters[filter].label} <X className="size-4" aria-label="Clear filter" />
            </button>
          ) : null}

          {groups.length ? (
            groups.map(([day, items]) => (
              <section key={day} aria-label={dayLabel(day)} className="mt-5">
                <h2 className="mb-1 text-[15px] font-semibold text-muted-foreground">{dayLabel(day)}</h2>
                {items.map((t) => <TransactionRow key={t.id} t={t} />)}
              </section>
            ))
          ) : (
            <div className="py-16 text-center">
              <p className="text-[18px] font-bold">{transactions.length ? "No matches" : "No activity yet"}</p>
              <p className="mt-1 text-[15px] text-muted-foreground">
                {transactions.length ? "Try a different search or filter." : "Payments you make will appear here."}
              </p>
              {transactions.length ? (
                <Button size="md" variant="secondary" className="mt-5" onClick={() => { setQuery(""); setFilter("all"); }}>Show everything</Button>
              ) : null}
            </div>
          )}
        </>
      )}

      <Sheet open={filtering} onClose={() => setFiltering(false)} title="Show">
        <div role="radiogroup" aria-label="Filter transactions" className="mt-3">
          {(Object.keys(filters) as Filter[]).map((key) => (
            <button
              key={key} type="button" role="radio" aria-checked={filter === key}
              onClick={() => { setFilter(key); setFiltering(false); }}
              className="-mx-3 flex h-14 w-[calc(100%+24px)] items-center justify-between rounded-2xl px-3 text-[17px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted active:bg-muted"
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
