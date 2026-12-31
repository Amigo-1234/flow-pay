"use client";

import { useState } from "react";
import { ArrowRight, Landmark, PiggyBank, Wallet } from "lucide-react";
import { toast } from "sonner";
import { DetailRow } from "@/components/app/detail-row";
import { Segmented } from "@/components/app/segmented";
import { usePortfolio } from "@/hooks/use-portfolio";
import { formatMoney, formatShort, parseScaled, scaledToRaw } from "@/lib/money";
import { fundingSources } from "@/lib/seed";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";
import { AmountField, QuickPicks } from "./amount-field";
import { FlowFrame, StepBody, useSteps } from "./flow-frame";
import { OutcomeStage } from "./outcome-stage";
import { PinPad } from "./pin-pad";

const order = ["amount", "review", "pin", "stage"] as const;
type Kind = "deposit" | "withdraw" | "transfer";
const verb: Record<Kind, string> = { deposit: "Deposit", withdraw: "Withdraw", transfer: "Transfer" };
const noun: Record<Kind, string> = { deposit: "deposit", withdraw: "withdrawal", transfer: "transfer" };

function Accounts({ value, onChange, label }: { value: string; onChange: (id: string) => void; label: string }) {
  return (
    <fieldset className="mt-8">
      <legend className="text-[16px] font-bold">{label}</legend>
      <div className="panel mt-3 divide-y overflow-hidden px-4">
        {fundingSources.map((s) => (
          <label key={s.id} className="flex min-h-16 cursor-pointer items-center gap-3.5">
            <span className="grid size-10 place-items-center rounded-full bg-muted"><Landmark className="size-[18px]" /></span>
            <span className="flex-1">
              <span className="block text-[16px] font-semibold">{s.name}</span>
              <span className="block text-[14px] text-muted-foreground">{s.detail}</span>
            </span>
            <input type="radio" name="account" value={s.id} checked={value === s.id} onChange={() => onChange(s.id)} className="peer sr-only" />
            <span className={cn("grid size-6 place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40", value === s.id ? "border-primary bg-primary" : "border-input")}>
              <span className={cn("size-2 rounded-full bg-primary-foreground transition-transform", value !== s.id && "scale-0")} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CashFlow({ type }: { type: Kind }) {
  const setUi = useUi((s) => s.set);
  const pin = useAccount((s) => s.pin);
  const { ledger } = usePortfolio();
  const { step, direction, go } = useSteps(order, "amount");
  const [raw, setRaw] = useState("");
  const [account, setAccount] = useState<string>(fundingSources[0].id);
  const [to, setTo] = useState<"reserve" | "cash">("reserve");
  const [key] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState<Transaction | null>(null);

  const amount = parseScaled(raw, 2);
  const source = fundingSources.find((s) => s.id === account)!;
  const accountName = `${source.name}, ${source.detail.toLowerCase()}`;
  const limit = type === "deposit" ? Infinity : type === "transfer" && to === "cash" ? ledger.reserve : ledger.cash;
  const error = amount > limit ? `You have ${formatMoney(limit)} available.` : undefined;
  const ready = amount > 0 && !error;
  const close = () => setUi({ flow: null });

  const names = { reserve: "Cash reserve", cash: "Available cash" };
  const from = type === "deposit" ? accountName : type === "withdraw" ? names.cash : names[to === "reserve" ? "cash" : "reserve"];
  const target = type === "deposit" ? names.cash : type === "withdraw" ? accountName : names[to];
  const cashAfter = ledger.cash + (type === "deposit" || (type === "transfer" && to === "cash") ? amount : -amount);

  const submit = () => {
    const store = useAccount.getState();
    const result =
      type === "deposit" ? store.deposit({ key, amount, account: accountName })
      : type === "withdraw" ? store.withdraw({ key, amount, account: accountName })
      : store.transfer({ key, amount, to });
    if (result.ok) return setReceipt(result.value);
    toast.error(result.error);
    go("amount");
  };

  const back = () => (step === "amount" ? close() : go("amount"));

  return (
    <FlowFrame
      step={step} direction={direction} first={step === "amount"} onBack={back} bare={step === "pin"}
      title={step === "amount" ? verb[type] : `Review ${noun[type]}`}
      stage={step === "stage" ? (
        <OutcomeStage
          key="stage" receipt={receipt} onProcessed={submit}
          working={type === "deposit" ? "Adding practice funds" : type === "withdraw" ? "Starting your withdrawal" : "Moving your cash"}
          headline={type === "deposit" ? "Ready to invest" : type === "withdraw" ? "Withdrawal on its way" : "Transfer complete"}
          figure={formatMoney(amount)}
          rows={[
            ["From", from], ["To", target],
            ...(type === "withdraw" ? [["Status", "Processing, about a minute"] as [string, string]] : []),
            ["Available cash", formatMoney(ledger.cash)],
          ]}
          onDone={close}
          onDetails={() => { close(); if (receipt) setUi({ transactionId: receipt.id }); }}
        />
      ) : null}
    >
      {step === "amount" ? (
        <StepBody action="Continue" disabled={!ready} onAction={() => go("review")}>
          {type === "transfer" ? (
            <Segmented
              label="Direction" value={to} onChange={setTo} className="mb-8"
              options={[{ value: "reserve", label: "To reserve" }, { value: "cash", label: "To available cash" }]}
            />
          ) : <div className="h-6" />}
          <AmountField
            raw={raw} onChange={setRaw} prefix="$" decimals={2} label={`${verb[type]} amount in dollars`} error={error}
            helper={type === "deposit" ? `Available cash: ${formatMoney(ledger.cash)}` : `${formatMoney(limit)} available`}
            onEnter={() => ready && go("review")}
          />
          <QuickPicks
            options={type === "deposit"
              ? [10_000, 50_000, 100_000, 500_000].map((c) => ({ label: formatShort(c), onPick: () => setRaw(scaledToRaw(c, 2)) }))
              : [0.25, 0.5, 0.75, 1].map((f) => ({ label: f === 1 ? "All" : `${f * 100}%`, onPick: () => setRaw(scaledToRaw(Math.floor(limit * f), 2)) }))}
          />
          {type === "transfer" ? (
            <p className="mt-8 text-[15px] leading-relaxed text-muted-foreground">
              Your reserve is cash you set aside. It stays part of your portfolio value but is not used for orders.
            </p>
          ) : (
            <Accounts value={account} onChange={setAccount} label={type === "deposit" ? "From" : "To"} />
          )}
        </StepBody>
      ) : null}

      {step === "review" ? (
        <StepBody action={`Confirm ${noun[type]}`} disabled={!ready} onAction={() => go(type === "withdraw" ? "pin" : "stage")}>
          <p className="text-[16px] text-muted-foreground">You’re {type === "deposit" ? "depositing" : type === "withdraw" ? "withdrawing" : "moving"}</p>
          <p className="figure mt-1 text-[52px] leading-tight">{formatMoney(amount)}</p>
          <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-start gap-2 text-center">
            {[{ Icon: type === "deposit" ? Landmark : to === "cash" && type === "transfer" ? PiggyBank : Wallet, name: from }, null,
              { Icon: type === "withdraw" ? Landmark : type === "transfer" && to === "reserve" ? PiggyBank : Wallet, name: target }].map((x, i) =>
              x ? (
                <div key={i}>
                  <span className="mx-auto grid size-13 place-items-center rounded-full border bg-card"><x.Icon className="size-5" /></span>
                  <p className="mx-auto mt-2 max-w-36 text-[14px] leading-snug font-medium">{x.name}</p>
                </div>
              ) : <ArrowRight key={i} className="mt-4 size-5 text-muted-foreground" aria-label="to" />,
            )}
          </div>
          <dl className="panel mt-7 px-4 py-2">
            <DetailRow label="Fee">{formatMoney(0)}</DetailRow>
            <DetailRow label="Arrives">{type === "withdraw" ? "About a minute" : "Right away"}</DetailRow>
            <DetailRow label="Available cash after" strong>{formatMoney(cashAfter)}</DetailRow>
          </dl>
          <p className="mt-4 text-[14px] text-muted-foreground">Practice transaction. No bank is contacted and no real money moves.</p>
        </StepBody>
      ) : null}

      {step === "pin" ? (
        <PinPad
          title="Confirm with your PIN" subtitle="Use your practice PIN, never a real bank PIN."
          verify={(v) => v === pin} onDone={() => go("stage")} onCancel={() => go("review")}
        />
      ) : null}
    </FlowFrame>
  );
}
