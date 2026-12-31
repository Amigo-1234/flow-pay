"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { shortDate, timeLabel, daysAgo } from "@/lib/dates";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { TransactionVisual, signedAmount, statusLabel } from "./transaction-visual";

export function TransactionRow({ t, showDate }: { t: Transaction; showDate?: boolean }) {
  const open = useUi((s) => s.set);
  const hideAmounts = useBank((s) => s.settings.hideAmounts);
  const settled = t.status === "completed";
  const Direction = t.direction === "in" ? ArrowDownLeft : ArrowUpRight;
  const when = showDate && daysAgo(t.createdAt) > 0 ? shortDate(t.createdAt) : timeLabel(t.createdAt);

  return (
    <button
      type="button"
      onClick={() => open({ transactionId: t.id })}
      className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted active:bg-muted"
    >
      <span className="relative">
        <TransactionVisual t={t} />
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full border-2 border-background",
            t.direction === "in" ? "bg-brand text-on-brand" : "bg-foreground text-background",
          )}
        >
          <Direction className="size-3" strokeWidth={3} aria-hidden />
          <span className="sr-only">{t.direction === "in" ? "Incoming" : "Outgoing"}</span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold">{t.title}</span>
        <span className="block truncate text-[14px] text-muted-foreground">
          {t.note ? `${t.note} · ` : ""}{when}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span
          className={cn(
            "block text-[16px] font-semibold tabular-nums",
            t.direction === "in" && settled && "text-brand-text",
            (t.status === "failed" || t.status === "cancelled") && "text-muted-foreground line-through",
          )}
        >
          {hideAmounts ? "••••" : signedAmount(t)}
        </span>
        {!settled ? (
          <span className={cn("block text-[13px] font-medium", t.status === "failed" ? "text-destructive" : "text-muted-foreground")}>
            {statusLabel[t.status]}
          </span>
        ) : null}
      </span>
    </button>
  );
}
