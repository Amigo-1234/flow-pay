"use client";

import { PersonAvatar } from "@/components/app/person-avatar";
import { LogoMark } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { brand } from "@/config/brand";
import { formatMoney } from "@/lib/money";
import type { Contact } from "@/lib/types";
import { useBank } from "@/store/bank";

const suggestions = ["Dinner", "Rent", "Groceries", "Tickets", "Gas", "Thank you"];

export function DetailsStep({
  contact, amount, paying, note, onNote, onContinue,
}: {
  contact: Contact; amount: number; paying: boolean; note: string;
  onNote: (v: string) => void; onContinue: () => void;
}) {
  const balance = useBank((s) => s.balance);
  const short = paying && amount > balance;
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5">
        <div className="text-center">
          <PersonAvatar name={contact.name} color={contact.color} className="mx-auto size-20" />
          <p className="mt-3 text-[20px] font-bold tracking-tight">{contact.name}</p>
          <p className="text-[15px] text-muted-foreground">${contact.username}</p>
          <p className="figure mt-3 text-[56px] leading-none">{formatMoney(amount)}</p>
        </div>

        <label htmlFor="note" className="mt-8 block text-[15px] font-bold">
          {paying ? "Note" : "Reason"} <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <Input
          id="note" value={note} onChange={(e) => onNote(e.target.value)} maxLength={80}
          placeholder={paying ? "What is it for?" : "Why are you asking?"}
          className="mt-2" enterKeyHint="done" autoComplete="off"
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
          {suggestions.map((s) => (
            <button
              key={s} type="button" onClick={() => onNote(s)} aria-pressed={note === s}
              className="press h-9 shrink-0 rounded-full bg-muted px-4 text-[14px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {s}
            </button>
          ))}
        </div>

        {paying ? (
          <div className="mt-8 mb-6">
            <h3 className="text-[15px] font-bold">Pay from</h3>
            <div className="mt-3 flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-brand text-on-brand"><LogoMark /></span>
              <div>
                <p className="text-[16px] font-semibold">{brand.name} balance</p>
                <p className={short ? "text-[14px] font-medium text-destructive" : "text-[14px] text-muted-foreground"}>
                  {formatMoney(balance)} available{short ? ", not enough for this" : ""}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
      <div className="px-5 pt-3 pb-[calc(var(--safe-bottom)+16px)]">
        <Button size="xl" className="w-full" disabled={short} onClick={onContinue}>
          {paying ? "Continue" : `Request ${formatMoney(amount)}`}
        </Button>
      </div>
    </div>
  );
}
