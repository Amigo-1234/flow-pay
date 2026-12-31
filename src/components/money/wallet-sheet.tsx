"use client";

import { toast } from "sonner";
import { Sheet } from "@/components/app/sheet";
import { formatMoney } from "@/lib/money";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { AmountForm } from "./amount-form";

export function WalletSheet() {
  const sheet = useUi((s) => s.walletSheet);
  const setUi = useUi((s) => s.set);
  const balance = useBank((s) => s.balance);
  const close = () => setUi({ walletSheet: null });

  const run = (kind: "add" | "withdraw") => (cents: number) => {
    const bank = useBank.getState();
    const result = kind === "add" ? bank.deposit(cents) : bank.withdraw(cents);
    close();
    if (!result.ok) toast.error(result.error);
    else toast.success(kind === "add" ? `${formatMoney(cents)} added` : `${formatMoney(cents)} withdrawn`);
  };

  return (
    <>
      <Sheet open={sheet === "add"} onClose={close} title="Add money" description="From Demo Bank •• 0000">
        <AmountForm quick={[2_500, 10_000, 25_000, 100_000]} submit={(a) => `Add ${a}`} onSubmit={run("add")} />
      </Sheet>
      <Sheet open={sheet === "withdraw"} onClose={close} title="Withdraw" description="To Demo Bank •• 0000">
        <AmountForm
          quick={[2_500, 10_000, 25_000, 100_000]} max={balance} maxLabel={`${formatMoney(balance)} available`}
          submit={(a) => `Withdraw ${a}`} onSubmit={run("withdraw")}
        />
      </Sheet>
    </>
  );
}
