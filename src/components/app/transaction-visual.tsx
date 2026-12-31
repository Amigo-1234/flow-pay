import { ArrowDownToLine, ArrowUpFromLine, Bus, PiggyBank, Receipt, ShoppingBag, ShoppingBasket, Utensils, type LucideIcon } from "lucide-react";
import type { SpendCategory, Transaction } from "@/lib/types";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { PersonAvatar } from "./person-avatar";

const categoryIcons: Partial<Record<SpendCategory, LucideIcon>> = {
  "Food & drink": Utensils,
  Groceries: ShoppingBasket,
  Transport: Bus,
  Shopping: ShoppingBag,
  "Bills & subscriptions": Receipt,
};

export function TransactionVisual({ t, className }: { t: Transaction; className?: string }) {
  if (t.contactId) return <PersonAvatar name={t.title} color={t.color} className={className} />;
  const Icon =
    t.kind === "deposit" ? ArrowDownToLine
    : t.kind === "withdrawal" ? ArrowUpFromLine
    : t.kind === "savings" ? PiggyBank
    : (t.category && categoryIcons[t.category]) || ShoppingBag;
  return (
    <span className={cn("grid size-12 shrink-0 place-items-center rounded-full bg-muted", className)} aria-hidden>
      <Icon className="size-[42%]" strokeWidth={2.1} />
    </span>
  );
}

export function signedAmount(t: Transaction) {
  return `${t.direction === "in" ? "+" : "−"}${formatMoney(t.amount)}`;
}

export const statusLabel: Record<Transaction["status"], string> = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
  cancelled: "Cancelled",
};
