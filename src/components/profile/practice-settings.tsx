"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Coins, History, RotateCcw, Sprout } from "lucide-react";
import { toast } from "sonner";
import { ConfirmSheet } from "@/components/app/confirm-sheet";
import { SubScreen } from "@/components/app/screen";
import { Segmented } from "@/components/app/segmented";
import { ActionRow } from "@/components/app/setting-row";
import { Sheet } from "@/components/app/sheet";
import { AmountField, QuickPicks } from "@/components/flow/amount-field";
import { Button } from "@/components/ui/button";
import { formatMoney, formatShort, parseScaled, scaledToRaw } from "@/lib/money";
import { useAccount, type OrderOutcome } from "@/store/account";

function FreshStart({ onDone }: { onDone: (cents: number) => void }) {
  const [raw, setRaw] = useState("10000");
  const cash = parseScaled(raw, 2);
  return (
    <div className="mt-6">
      <AmountField raw={raw} onChange={setRaw} prefix="$" decimals={2} label="Opening cash" helper="Opening cash" onEnter={() => onDone(cash)} />
      <QuickPicks options={[100_000, 1_000_000, 5_000_000, 10_000_000].map((c) => ({ label: formatShort(c), onPick: () => setRaw(scaledToRaw(c, 2)) }))} />
      <Button size="xl" variant="destructive" className="mt-5 w-full" onClick={() => onDone(cash)}>Replace my portfolio</Button>
    </div>
  );
}

export function PracticeSettings() {
  const router = useRouter();
  const { nextOutcome, setNextOutcome, payDividend, startFresh, restoreSample, resetAll } = useAccount();
  const [panel, setPanel] = useState<"fresh" | "sample" | "reset" | null>(null);
  const close = () => setPanel(null);

  const dividend = () => {
    const result = payDividend();
    if (result.ok) toast.success(`${formatMoney(result.value.amount)} income received`);
    else toast.error(result.error);
  };

  return (
    <SubScreen title="Practice settings" back="/profile">
      <p className="mt-2 text-[16px] text-muted-foreground">Set up situations you want to try.</p>
      <h2 className="mt-7 text-[16px] font-semibold">Next order</h2>
      <p className="text-[14px] text-muted-foreground">Applies once, then goes back to Fills.</p>
      <Segmented<OrderOutcome>
        className="mt-3" label="Next order outcome" value={nextOutcome} onChange={setNextOutcome}
        options={[{ value: "success", label: "Fills" }, { value: "failed", label: "Is rejected" }]}
      />
      <div className="panel mt-7 px-4 py-1">
        <ActionRow icon={Coins} title="Simulate an income payment" detail="A quarter’s dividend or interest from a holding" onClick={dividend} />
        <ActionRow icon={Sprout} title="Start a new portfolio" detail="Begin with only cash" onClick={() => setPanel("fresh")} />
        <ActionRow icon={History} title="Restore the sample portfolio" onClick={() => setPanel("sample")} />
        <ActionRow icon={RotateCcw} title="Reset everything" danger onClick={() => setPanel("reset")} />
      </div>

      <Sheet open={panel === "fresh"} onClose={close} title="Start a new portfolio" description="Your current investments and activity will be removed.">
        <FreshStart onDone={(cents) => { startFresh(cents); close(); toast.success("New portfolio ready"); router.push("/"); }} />
      </Sheet>
      <ConfirmSheet
        open={panel === "sample"} onClose={close} title="Restore the sample portfolio?" confirmLabel="Restore sample"
        description="Your current investments and activity are replaced. Your profile, PIN and watchlist stay."
        onConfirm={() => { restoreSample(); toast.success("Sample portfolio restored"); }}
      />
      <ConfirmSheet
        open={panel === "reset"} onClose={close} title="Reset everything?" confirmLabel="Reset everything"
        description="Your profile, PIN, investments and settings return to their starting state. This cannot be undone."
        onConfirm={() => { resetAll(); toast.success("Everything reset"); router.push("/"); }}
      />
    </SubScreen>
  );
}
