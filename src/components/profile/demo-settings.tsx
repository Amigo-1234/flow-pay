"use client";

import { useState } from "react";
import { ArrowDownLeft, Eraser, History, RotateCcw, UserPlus, Wallet } from "lucide-react";
import { toast } from "sonner";
import { ConfirmSheet } from "@/components/app/confirm-sheet";
import { ContactSheet } from "@/components/app/contact-sheet";
import { PersonAvatar } from "@/components/app/person-avatar";
import { SubScreen } from "@/components/app/screen";
import { Segmented } from "@/components/app/segmented";
import { ActionRow } from "@/components/app/setting-row";
import { Sheet } from "@/components/app/sheet";
import { AmountForm } from "@/components/money/amount-form";
import { formatMoney } from "@/lib/money";
import type { Outcome } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";

type Panel = "balance" | "incoming" | "contact" | "restore" | "clear" | "defaults" | null;

function Incoming({ onDone }: { onDone: () => void }) {
  const contacts = useBank((s) => s.contacts);
  const [from, setFrom] = useState(contacts[0].id);
  return (
    <>
      <div className="no-scrollbar -mx-5 mt-3 flex gap-1 overflow-x-auto px-3" data-vaul-no-drag role="radiogroup" aria-label="From">
        {contacts.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={from === c.id} aria-label={c.name} onClick={() => setFrom(c.id)} className="press w-[68px] shrink-0 py-1.5 text-center outline-none focus-visible:bg-muted">
            <PersonAvatar name={c.name} color={c.color} className={cn("mx-auto size-12 transition-opacity", from !== c.id && "opacity-35")} />
            <span className={cn("mt-1 block truncate text-[13px]", from === c.id ? "font-semibold" : "text-muted-foreground")}>{c.name.split(" ")[0]}</span>
          </button>
        ))}
      </div>
      <AmountForm
        quick={[2_000, 5_000, 20_000, 100_000]} submit={(a) => `Receive ${a}`}
        onSubmit={(cents) => {
          const result = useBank.getState().simulateIncoming(from, cents, "");
          onDone();
          if (result.ok) toast.success(`${result.value.title} paid you ${formatMoney(cents)}`);
          else toast.error(result.error);
        }}
      />
    </>
  );
}

export function DemoSettings() {
  const { startingBalance, nextOutcome, setNextOutcome, setStartingBalance, restoreHistory, clearHistory, resetAll } = useBank();
  const [panel, setPanel] = useState<Panel>(null);
  const close = () => setPanel(null);

  return (
    <SubScreen title="Demo settings" back="/profile">
      <h2 className="mt-6 text-[16px] font-semibold">Next payment</h2>
      <p className="text-[14px] text-muted-foreground">Applies once, then goes back to Succeeds.</p>
      <Segmented<Outcome>
        className="mt-3" label="Next payment outcome" value={nextOutcome} onChange={setNextOutcome}
        options={[{ value: "success", label: "Succeeds" }, { value: "pending", label: "Pending" }, { value: "failed", label: "Fails" }]}
      />
      <div className="mt-6 border-t pt-3">
        <ActionRow icon={Wallet} title="Starting balance" value={formatMoney(startingBalance)} onClick={() => setPanel("balance")} />
        <ActionRow icon={ArrowDownLeft} title="Simulate incoming payment" onClick={() => setPanel("incoming")} />
        <ActionRow icon={UserPlus} title="Create a demo person" onClick={() => setPanel("contact")} />
      </div>
      <div className="mt-3 border-t pt-3">
        <ActionRow icon={History} title="Reset transaction history" detail="Back to the 30-day sample" onClick={() => setPanel("restore")} />
        <ActionRow icon={Eraser} title="Clear all transactions" detail="Start from an empty list" onClick={() => setPanel("clear")} />
        <ActionRow icon={RotateCcw} title="Restore default demo data" danger onClick={() => setPanel("defaults")} />
      </div>

      <Sheet open={panel === "balance"} onClose={close} title="Starting balance" description="Also sets your current virtual balance.">
        <AmountForm
          initial={startingBalance} allowZero quick={[0, 50_000, 500_000, 10_000_000]} submit={(a) => `Set to ${a}`}
          onSubmit={(cents) => { setStartingBalance(cents); close(); toast.success(`Balance set to ${formatMoney(cents)}`); }}
        />
      </Sheet>
      <Sheet open={panel === "incoming"} onClose={close} title="Incoming payment" description="Who is it from?">
        <Incoming onDone={close} />
      </Sheet>
      <ContactSheet open={panel === "contact"} onClose={close} onCreated={(c) => toast.success(`${c.name} added`)} />
      <ConfirmSheet
        open={panel === "restore"} onClose={close} title="Reset transaction history?" confirmLabel="Reset history"
        description={`Replaces your transactions with the sample and returns your balance to ${formatMoney(startingBalance)}.`}
        onConfirm={() => { restoreHistory(); toast.success("History reset"); }}
      />
      <ConfirmSheet
        open={panel === "clear"} onClose={close} title="Clear all transactions?" confirmLabel="Clear transactions"
        description={`Removes every transaction and returns your balance to ${formatMoney(startingBalance)}.`}
        onConfirm={() => { clearHistory(); toast.success("Transactions cleared"); }}
      />
      <ConfirmSheet
        open={panel === "defaults"} onClose={close} title="Restore default demo data?" confirmLabel="Restore defaults"
        description="Everything returns to the original sample account, including your PIN and profile."
        onConfirm={() => { resetAll(); toast.success("Defaults restored"); }}
      />
    </SubScreen>
  );
}
