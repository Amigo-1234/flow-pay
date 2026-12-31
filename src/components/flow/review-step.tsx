"use client";

import { PersonAvatar } from "@/components/app/person-avatar";
import { DetailRow } from "@/components/app/detail-row";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import type { Contact } from "@/lib/types";
import { useBank } from "@/store/bank";

export function ReviewStep({
  contact, amount, note, onConfirm,
}: { contact: Contact; amount: number; note: string; onConfirm: () => void }) {
  const balance = useBank((s) => s.balance);
  const fee = 0;
  const total = amount + fee;
  const short = total > balance;
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-8">
        <p className="text-[17px] text-muted-foreground">You’re paying</p>
        <p className="figure mt-1 text-[60px] leading-none">{formatMoney(amount)}</p>
        <div className="mt-7 flex items-center gap-3">
          <PersonAvatar name={contact.name} color={contact.color} className="size-14" />
          <div>
            <p className="text-[18px] font-bold tracking-tight">{contact.name}</p>
            <p className="text-[15px] text-muted-foreground">${contact.username}</p>
          </div>
        </div>
        <dl className="mt-7 border-t pt-2">
          <DetailRow label="Note">{note.trim() || "None"}</DetailRow>
          <DetailRow label="Fee">{formatMoney(fee)}</DetailRow>
          <DetailRow label="Total" strong>{formatMoney(total)}</DetailRow>
          <DetailRow label="Balance after">{short ? "Not enough funds" : formatMoney(balance - total)}</DetailRow>
        </dl>
      </div>
      <div className="px-5 pt-3 pb-[calc(var(--safe-bottom)+16px)]">
        <Button size="xl" className="w-full" disabled={short} onClick={onConfirm}>Confirm demo payment</Button>
      </div>
    </div>
  );
}
