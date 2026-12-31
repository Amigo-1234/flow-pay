"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Sheet } from "@/components/app/sheet";
import { Segmented } from "@/components/app/segmented";
import { formatMoney } from "@/lib/money";
import { useBank } from "@/store/bank";
import { AmountForm } from "./amount-form";

type Mode = "savings" | "balance" | "goal";

export function SavingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { balance, savings, savingsGoal } = useBank();
  const [mode, setMode] = useState<Mode>("savings");
  const quick = [2_500, 5_000, 10_000, 50_000];

  const move = (cents: number) => {
    const bank = useBank.getState();
    onClose();
    if (mode === "goal") {
      bank.setSavingsGoal(cents);
      toast.success(`Goal set to ${formatMoney(cents)}`);
      return;
    }
    const result = bank.moveSavings(cents, mode);
    if (!result.ok) toast.error(result.error);
    else toast.success(mode === "savings" ? `${formatMoney(cents)} saved` : `${formatMoney(cents)} back in your balance`);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Savings" description={`${formatMoney(savings)} saved of ${formatMoney(savingsGoal)}`}>
      <Segmented
        className="mt-4" label="Savings action" value={mode} onChange={setMode}
        options={[{ value: "savings", label: "Save" }, { value: "balance", label: "Take out" }, { value: "goal", label: "Set goal" }]}
      />
      <AmountForm
        key={mode}
        quick={mode === "goal" ? [100_000, 250_000, 500_000, 1_000_000] : quick}
        max={mode === "savings" ? balance : mode === "balance" ? savings : undefined}
        maxLabel={mode === "goal" ? "How much are you aiming for?" : `${formatMoney(mode === "savings" ? balance : savings)} available`}
        submit={(a) => (mode === "savings" ? `Save ${a}` : mode === "balance" ? `Take out ${a}` : `Set goal to ${a}`)}
        onSubmit={move}
      />
    </Sheet>
  );
}
