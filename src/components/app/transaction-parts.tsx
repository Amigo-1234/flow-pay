import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Coins } from "lucide-react";
import { mustAsset } from "@/lib/market/assets";
import { formatMoney, formatUnits } from "@/lib/money";
import type { Transaction, TransactionKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AssetLogo } from "./asset-logo";

export const kindLabel: Record<TransactionKind, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  buy: "Purchase",
  sell: "Sale",
  dividend: "Dividend",
  interest: "Investment return",
  transfer: "Portfolio transfer",
};

export const statusLabel: Record<Transaction["status"], string> = {
  completed: "Completed", pending: "Processing", failed: "Rejected", cancelled: "Cancelled",
};

export function titleOf(t: Transaction) {
  if (t.assetId) return mustAsset(t.assetId).name;
  if (t.kind === "transfer") return t.to === "reserve" ? "To cash reserve" : "To available cash";
  return kindLabel[t.kind];
}

export function subtitleOf(t: Transaction) {
  switch (t.kind) {
    case "buy": return `Bought ${formatUnits(t.units!)} ${mustAsset(t.assetId!).symbol}`;
    case "sell": return `Sold ${formatUnits(t.units!)} ${mustAsset(t.assetId!).symbol}`;
    case "dividend": return "Dividend";
    case "interest": return "Interest";
    case "transfer": return "Portfolio transfer";
    default: return t.account?.split(",")[0] ?? "";
  }
}

const incoming = (t: Transaction) =>
  t.kind === "deposit" || t.kind === "sell" || t.kind === "dividend" || t.kind === "interest" || (t.kind === "transfer" && t.to === "cash");
/** Signed by its effect on available cash. */
export const cashAmount = (t: Transaction) => `${incoming(t) ? "+" : "−"}${formatMoney(t.amount)}`;
export const isIncoming = incoming;

export function TransactionVisual({ t, className }: { t: Transaction; className?: string }) {
  if (t.assetId) return <AssetLogo assetId={t.assetId} className={className} />;
  const Icon = t.kind === "deposit" ? ArrowDownToLine : t.kind === "withdrawal" ? ArrowUpFromLine : t.kind === "transfer" ? ArrowLeftRight : Coins;
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary", className)} aria-hidden>
      <Icon className="size-[42%]" strokeWidth={2.1} />
    </span>
  );
}
