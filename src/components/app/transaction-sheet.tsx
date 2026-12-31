"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePortfolio } from "@/hooks/use-portfolio";
import { fullDate, timeLabel } from "@/lib/dates";
import { mustAsset } from "@/lib/market/assets";
import { formatMoney, formatSigned, formatUnits } from "@/lib/money";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";
import { DetailRow } from "./detail-row";
import { Sheet } from "./sheet";
import { TransactionVisual, cashAmount, kindLabel, statusLabel, titleOf } from "./transaction-parts";

function WithdrawalProgress({ t }: { t: Transaction }) {
  const done = t.status === "completed";
  const steps = [
    { label: "Requested", detail: timeLabel(t.createdAt), on: true },
    { label: "Processing", detail: done ? "Done" : "Usually about a minute", on: true },
    { label: "Completed", detail: done && t.settlesAt ? timeLabel(t.settlesAt) : "Next", on: done },
  ];
  return (
    <ol className="mt-6 grid grid-cols-3" aria-label="Withdrawal status">
      {steps.map((s, i) => (
        <li key={s.label} className="relative text-center">
          {i ? <span className={cn("absolute top-3 right-1/2 h-0.5 w-full transition-colors duration-500", s.on ? "bg-brand" : "bg-border")} aria-hidden /> : null}
          <span className={cn("relative mx-auto grid size-6 place-items-center rounded-full transition-colors duration-500", s.on ? "bg-brand text-deep" : "bg-border")}>
            {s.on && (i !== 1 || done) ? <Check className="size-3.5" strokeWidth={3.5} /> : <span className={cn("size-2 rounded-full bg-current", s.on && "animate-pulse")} />}
          </span>
          <span className="mt-1.5 block text-[14px] font-semibold">{s.label}</span>
          <span className="block px-1 text-[13px] leading-tight text-muted-foreground">{s.detail}</span>
        </li>
      ))}
    </ol>
  );
}

export function TransactionSheet() {
  const id = useUi((s) => s.transactionId);
  const setUi = useUi((s) => s.set);
  const pathname = usePathname();
  const live = useAccount((s) => s.transactions.find((t) => t.id === id));
  const { ledger } = usePortfolio();
  // Keeps the content in place while the sheet slides away.
  const [last, setLast] = useState<Transaction | undefined>();
  if (live && live !== last) setLast(live);
  const t = live ?? last;
  const close = () => setUi({ transactionId: null });

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Reference copied");
    } catch {
      toast.error("Copying is blocked in this browser");
    }
  };

  const asset = t?.assetId ? mustAsset(t.assetId) : undefined;
  const result = t ? ledger.saleResult.get(t.id) : undefined;
  const trade = t?.kind === "buy" || t?.kind === "sell";

  return (
    <Sheet open={Boolean(live)} onClose={close} title="Transaction details" hideTitle key={pathname}>
      {t ? (
        <div>
          <div className="pt-3 text-center">
            <TransactionVisual t={t} className="mx-auto size-16" />
            <p className="mt-3 text-[18px] font-bold tracking-tight">{titleOf(t)}</p>
            <p className="figure mt-2 text-[46px] leading-none">{cashAmount(t)}</p>
            <p className={cn(
              "mt-3 inline-block rounded-full px-3 py-1 text-[14px] font-semibold",
              t.status === "completed" ? "bg-gain-soft text-gain" : t.status === "failed" ? "bg-loss-soft text-loss" : "bg-muted",
            )}>
              {statusLabel[t.status]}
            </p>
            {t.failureReason ? <p className="mt-3 text-[15px] text-muted-foreground">{t.failureReason}</p> : null}
          </div>
          {t.kind === "withdrawal" && (t.status === "pending" || t.settlesAt) && t.status !== "cancelled" ? <WithdrawalProgress t={t} /> : null}
          <dl className="mt-6 border-t pt-2">
            <DetailRow label="Type">{kindLabel[t.kind]}</DetailRow>
            {trade && asset ? (
              <>
                <DetailRow label="Units">{formatUnits(t.units!)} {asset.symbol}</DetailRow>
                <DetailRow label="Simulated price">{formatMoney(t.price!)}</DetailRow>
              </>
            ) : null}
            {result !== undefined ? (
              <DetailRow label="Realized return"><span className={result >= 0 ? "text-gain" : "text-loss"}>{formatSigned(result)}</span></DetailRow>
            ) : null}
            {t.account ? <DetailRow label={t.kind === "deposit" ? "From" : "To"}>{t.account}</DetailRow> : null}
            {t.kind === "transfer" ? <DetailRow label="From">{t.to === "reserve" ? "Available cash" : "Cash reserve"}</DetailRow> : null}
            <DetailRow label="Date">{fullDate(t.createdAt)}</DetailRow>
            <DetailRow label="Fees">{formatMoney(0)}</DetailRow>
            <DetailRow label="Reference">
              <button type="button" onClick={() => copy(t.reference)} className="press -my-2 inline-flex items-center gap-1.5 py-2 font-medium" aria-label={`Copy reference ${t.reference}`}>
                {t.reference} <Copy className="size-4 text-muted-foreground" />
              </button>
            </DetailRow>
          </dl>
          <p className="mt-3 rounded-2xl bg-muted px-4 py-3 text-[14px] text-muted-foreground">
            Practice transaction with simulated funds. It is not proof of a real payment, trade or holding.
          </p>
          <div className="mt-4 grid gap-2.5">
            {t.status === "pending" ? (
              <Button size="xl" variant="destructive" onClick={() => { useAccount.getState().cancelPending(t.id); toast.success(`${formatMoney(t.amount)} returned to available cash`); }}>
                Cancel withdrawal
              </Button>
            ) : asset && pathname !== `/asset/${asset.id}` ? (
              <Button asChild size="xl"><Link href={`/asset/${asset.id}`}>View {asset.name}</Link></Button>
            ) : (
              <Button size="xl" variant="secondary" onClick={close}>Close</Button>
            )}
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}
