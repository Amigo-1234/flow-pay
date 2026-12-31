"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fullDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { DetailRow } from "./detail-row";
import { Sheet } from "./sheet";
import { TransactionVisual, signedAmount, statusLabel } from "./transaction-visual";

const kindLabel: Record<Transaction["kind"], string> = {
  sent: "Payment sent",
  received: "Payment received",
  deposit: "Added money",
  withdrawal: "Withdrawal",
  card: "Card purchase",
  savings: "Savings transfer",
};

export function TransactionSheet() {
  const id = useUi((s) => s.transactionId);
  const setUi = useUi((s) => s.set);
  const pathname = usePathname();
  const live = useBank((s) => s.transactions.find((t) => t.id === id));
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

  const again = (from: Transaction) => {
    close();
    setUi({ flow: { mode: "pay", amount: from.amount, contactId: from.contactId, note: from.note } });
  };

  return (
    <Sheet open={Boolean(live)} onClose={close} title="Transaction details" hideTitle key={pathname}>
      {t ? (
        <div>
          <div className="pt-3 text-center">
            <TransactionVisual t={t} className="mx-auto size-[72px]" />
            <p className="mt-3 text-[20px] font-bold tracking-tight">{t.title}</p>
            {t.username ? <p className="text-[15px] text-muted-foreground">${t.username}</p> : null}
            <p className="figure mt-3 text-[52px] leading-none">{signedAmount(t)}</p>
            <p
              className={cn(
                "mt-3 inline-block rounded-full px-3 py-1 text-[14px] font-semibold",
                t.status === "completed" ? "bg-brand text-on-brand"
                : t.status === "failed" ? "bg-destructive/12 text-destructive" : "bg-muted",
              )}
            >
              {statusLabel[t.status]}
            </p>
            {t.failureReason ? <p className="mt-3 text-[15px] text-muted-foreground">{t.failureReason}</p> : null}
          </div>
          <dl className="mt-6 border-t pt-2">
            <DetailRow label="Type">{kindLabel[t.kind]}</DetailRow>
            {t.note ? <DetailRow label="Note">{t.note}</DetailRow> : null}
            <DetailRow label="Date">{fullDate(t.createdAt)}</DetailRow>
            <DetailRow label={t.direction === "in" ? "From" : "Paid from"}>{t.source}</DetailRow>
            <DetailRow label="Fee">{formatMoney(t.fee)}</DetailRow>
            <DetailRow label="Demo reference">
              <button type="button" onClick={() => copy(t.reference)} className="press -my-2 inline-flex items-center gap-1.5 py-2 font-medium" aria-label={`Copy reference ${t.reference}`}>
                {t.reference} <Copy className="size-4 text-muted-foreground" />
              </button>
            </DetailRow>
          </dl>
          <p className="mt-3 rounded-2xl bg-muted px-4 py-3 text-[14px] text-muted-foreground">
            Simulated transaction using virtual funds. This is not proof of a real payment.
          </p>
          <div className="mt-4 grid gap-2.5">
            {t.status === "pending" ? (
              <>
                <Button size="xl" onClick={() => { useBank.getState().settlePending(t.id); toast.success("Marked as completed"); }}>
                  Simulate completion
                </Button>
                <Button size="xl" variant="destructive" onClick={() => { useBank.getState().cancelPending(t.id); toast.success(`${formatMoney(t.amount)} returned to your balance`); }}>
                  Cancel payment
                </Button>
              </>
            ) : t.kind === "sent" ? (
              <Button size="xl" onClick={() => again(t)}>{t.status === "failed" ? "Try again" : "Pay again"}</Button>
            ) : (
              <Button size="xl" variant="secondary" onClick={close}>Close</Button>
            )}
          </div>
        </div>
      ) : null}
    </Sheet>
  );
}
