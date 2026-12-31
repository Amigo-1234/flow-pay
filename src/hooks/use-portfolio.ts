"use client";

import { useMemo } from "react";
import { formatMoney, formatSigned, type Cents } from "@/lib/money";
import { dayChange, priceAt } from "@/lib/market/engine";
import { replay, valuePortfolio } from "@/lib/portfolio";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";

/** Everything derived from the ledger at the current simulated prices. */
export function usePortfolio() {
  const transactions = useAccount((s) => s.transactions);
  const epoch = useAccount((s) => s.epoch);
  const now = useUi((s) => s.now);
  const ledger = useMemo(() => replay(transactions), [transactions]);
  const portfolio = useMemo(
    () => valuePortfolio(ledger, transactions, now, epoch),
    [ledger, transactions, now, epoch],
  );
  return { ...portfolio, ledger, transactions, epoch, now };
}

export function useQuote(assetId: string) {
  const epoch = useAccount((s) => s.epoch);
  const now = useUi((s) => s.now);
  return { price: priceAt(assetId, now, epoch), change: dayChange(assetId, now, epoch) };
}

export const MASK = "••••••";
/** Money formatters that respect the balance visibility toggle. */
export function useMasked() {
  const hidden = useAccount((s) => s.balanceHidden);
  return {
    hidden,
    show: (cents: Cents) => (hidden ? MASK : formatMoney(cents)),
    signed: (cents: Cents) => (hidden ? MASK : formatSigned(cents)),
  };
}
