"use client";

import { daysAgo, shortDate, timeLabel } from "@/lib/dates";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";
import { rowClass } from "./asset-row";
import { TransactionVisual, cashAmount, isIncoming, statusLabel, subtitleOf, titleOf } from "./transaction-parts";

export function TransactionRow({ t, showDate }: { t: Transaction; showDate?: boolean }) {
  const setUi = useUi((s) => s.set);
  const hide = useAccount((s) => s.settings.hideAmounts || s.balanceHidden);
  const done = t.status === "completed";
  const when = showDate && daysAgo(t.createdAt) > 0 ? shortDate(t.createdAt) : timeLabel(t.createdAt);
  return (
    <button type="button" onClick={() => setUi({ transactionId: t.id })} className={rowClass} data-testid="transaction">
      <TransactionVisual t={t} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold">{titleOf(t)}</span>
        <span className="block truncate text-[14px] text-muted-foreground">{subtitleOf(t)}, {when}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className={cn("block text-[16px] font-semibold tabular-nums", done && isIncoming(t) && "text-gain", (t.status === "failed" || t.status === "cancelled") && "text-muted-foreground line-through")}>
          {hide ? "••••" : cashAmount(t)}
        </span>
        {done ? null : <span className={cn("block text-[13px] font-medium", t.status === "failed" ? "text-loss" : "text-muted-foreground")}>{statusLabel[t.status]}</span>}
      </span>
    </button>
  );
}
