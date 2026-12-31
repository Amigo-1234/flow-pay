"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AssetLogo } from "@/components/app/asset-logo";
import { Change } from "@/components/app/change";
import { DetailRow } from "@/components/app/detail-row";
import { Segmented } from "@/components/app/segmented";
import { usePortfolio, useQuote } from "@/hooks/use-portfolio";
import { mustAsset } from "@/lib/market/assets";
import { formatMoney, formatShort, formatUnits, parseScaled, scaledToRaw, unitsFor, valueOf } from "@/lib/money";
import type { Transaction } from "@/lib/types";
import { MIN_ORDER, useAccount } from "@/store/account";
import { useUi, type Flow } from "@/store/ui";
import { AmountField, QuickPicks } from "./amount-field";
import { FlowFrame, StepBody, useSteps } from "./flow-frame";
import { OutcomeStage } from "./outcome-stage";
import { PickStep } from "./pick-step";
import { PinPad } from "./pin-pad";

const order = ["pick", "amount", "review", "pin", "stage"] as const;

export function OrderFlow({ flow }: { flow: Extract<Flow, { type: "order" }> }) {
  const [assetId, setAssetId] = useState(flow.assetId ?? null);
  const steps = useSteps(order, flow.assetId ? "amount" : "pick");
  const setUi = useUi((s) => s.set);

  if (!assetId || steps.step === "pick") {
    return (
      <FlowFrame step="pick" direction={steps.direction} first title="Invest in" onBack={() => setUi({ flow: null })}>
        <PickStep onPick={(id) => { setAssetId(id); steps.go("amount"); }} />
      </FlowFrame>
    );
  }
  return <Order key={assetId} assetId={assetId} side={flow.side} steps={steps} picked={!flow.assetId} />;
}

function Order({
  assetId, side, steps, picked,
}: { assetId: string; side: "buy" | "sell"; steps: ReturnType<typeof useSteps<(typeof order)[number]>>; picked: boolean }) {
  const { step, direction, go } = steps;
  const asset = mustAsset(assetId);
  const setUi = useUi((s) => s.set);
  const { pin, settings } = useAccount();
  const { ledger, holdings } = usePortfolio();
  const { price, change } = useQuote(assetId);
  const [mode, setMode] = useState<"dollars" | "units">("dollars");
  const [raw, setRaw] = useState("");
  const [all, setAll] = useState(false);
  const [key] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState<Transaction | null>(null);

  const buying = side === "buy";
  const position = holdings.find((h) => h.assetId === assetId);
  const held = position?.units ?? 0;
  const heldValue = valueOf(held, price);
  const typed = parseScaled(raw, mode === "dollars" ? 2 : 8);
  // Selling everything follows the live price, so the figure stays honest.
  const amount = all ? heldValue : mode === "dollars" ? typed : valueOf(typed, price);
  const units = all ? held : mode === "units" ? typed : unitsFor(typed, price);
  const shownRaw = all ? (mode === "dollars" ? scaledToRaw(heldValue, 2) : scaledToRaw(held, 8)) : raw;
  const many = `${asset.unit}s`;

  const error =
    buying && amount > ledger.cash ? `You have ${formatMoney(ledger.cash)} to invest.`
    : !buying && !all && (mode === "units" ? units > held : amount > heldValue) ? `You hold ${formatUnits(held)} ${asset.symbol}, worth ${formatMoney(heldValue)}.`
    : buying && amount > 0 && amount < MIN_ORDER ? "The smallest order is $1.00."
    : undefined;
  const ready = amount > 0 && units > 0 && !error;
  const close = () => setUi({ flow: null });

  const change$ = (next: string) => { setAll(false); setRaw(next); };
  const switchMode = (next: "dollars" | "units") => {
    // Carries the amount across so switching never loses what was typed.
    if (!all && typed > 0) setRaw(next === "units" ? scaledToRaw(Math.floor(units / 100) * 100, 8) : scaledToRaw(amount, 2));
    setMode(next);
  };
  const part = (f: number) => {
    if (!buying && f === 1) return setAll(true);
    const dollars = Math.floor((buying ? ledger.cash : heldValue) * f);
    change$(mode === "dollars" ? scaledToRaw(dollars, 2) : scaledToRaw(buying ? unitsFor(dollars, price) : Math.floor(held * f), 8));
  };

  const submit = () => {
    const result = useAccount.getState().placeOrder({ key, assetId, side, all, ...(mode === "dollars" ? { amount } : { units }) });
    if (result.ok) return setReceipt(result.value);
    toast.error(result.error);
    go("amount");
  };

  const back = () => (step === "review" ? go("amount") : picked ? go("pick") : close());
  const failed = receipt?.status === "failed";

  return (
    <FlowFrame
      step={step} direction={direction} onBack={back} bare={step === "pin"} first={step === "amount" && !picked}
      title={step === "amount" ? `${buying ? "Buy" : "Sell"} ${asset.name}` : "Review order"}
      stage={step === "stage" ? (
        <OutcomeStage
          key="stage" receipt={receipt} onProcessed={submit}
          working={`Placing your ${side} order`}
          headline={failed ? "Order rejected" : buying ? `You own more ${asset.name}` : `${asset.name} sold`}
          figure={formatMoney(receipt?.amount ?? amount)}
          badge={<><AssetLogo assetId={assetId} className="size-8" /><span className="text-[17px] font-semibold">{formatUnits(receipt?.units ?? units)} {asset.symbol}</span></>}
          rows={[
            ...(failed ? [["Moved", "Nothing"] as [string, string]] : []),
            [failed ? "Quoted price" : "Filled at", formatMoney(receipt?.price ?? price)],
            ["Available cash", formatMoney(ledger.cash)],
          ]}
          onDone={close}
          onDetails={() => { close(); if (receipt) setUi({ transactionId: receipt.id }); }}
        />
      ) : null}
    >
      {step === "amount" ? (
        <StepBody action="Review order" disabled={!ready} onAction={() => go("review")}>
          <div className="flex items-center gap-3">
            <AssetLogo assetId={assetId} />
            <div className="flex-1">
              <p className="text-[16px] font-semibold">{asset.symbol}</p>
              <p className="text-[14px] text-muted-foreground">Simulated price</p>
            </div>
            <div className="text-right">
              <p className="text-[16px] font-semibold tabular-nums">{formatMoney(price)}</p>
              <Change ratio={change} className="text-[14px]" />
            </div>
          </div>
          <Segmented
            label="Order in" value={mode} onChange={switchMode} className="mt-5 mb-8"
            options={[{ value: "dollars", label: "Dollars" }, { value: "units", label: many[0].toUpperCase() + many.slice(1) }]}
          />
          <AmountField
            key={mode} raw={shownRaw} onChange={change$} decimals={mode === "dollars" ? 2 : 8}
            prefix={mode === "dollars" ? "$" : undefined} suffix={mode === "units" ? asset.symbol : undefined}
            label={mode === "dollars" ? "Order amount in dollars" : `Number of ${many}`} error={error}
            helper={mode === "dollars" ? `About ${formatUnits(units)} ${asset.symbol}` : `About ${formatMoney(amount)}`}
            onEnter={() => ready && go("review")}
          />
          <QuickPicks
            options={buying && mode === "dollars" && ledger.cash >= 50_000
              ? [...[5_000, 10_000, 50_000].map((c) => ({ label: formatShort(c), onPick: () => change$(scaledToRaw(c, 2)) })), { label: "Max", onPick: () => part(1) }]
              : [0.25, 0.5, 0.75, 1].map((f) => ({ label: f === 1 ? (buying ? "Max" : "All") : `${f * 100}%`, onPick: () => part(f) }))}
          />
          <dl className="panel mt-8 px-4 py-2">
            <DetailRow label="Available cash">{formatMoney(ledger.cash)}</DetailRow>
            <DetailRow label="You hold">{held ? `${formatUnits(held)} ${asset.symbol}` : "None yet"}</DetailRow>
          </dl>
          {buying && ledger.cash < MIN_ORDER ? (
            <button type="button" onClick={() => setUi({ flow: { type: "deposit" } })} className="press mt-4 h-11 w-full rounded-full text-[16px] font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Deposit practice funds first
            </button>
          ) : null}
        </StepBody>
      ) : null}

      {step === "review" ? (
        <StepBody action={`${buying ? "Buy" : "Sell"} ${asset.symbol}`} disabled={!ready} onAction={() => go(settings.pinForOrders ? "pin" : "stage")}>
          <AssetLogo assetId={assetId} className="size-14" />
          <p className="mt-4 text-[16px] text-muted-foreground">You’re {buying ? "investing" : "selling"}</p>
          <p className="figure mt-1 text-[52px] leading-tight">{formatMoney(amount)}</p>
          <p className="text-[17px] font-medium">{buying ? "in" : "of"} {asset.name}</p>
          <dl className="panel mt-7 px-4 py-2">
            <DetailRow label="Order type">Market {side}</DetailRow>
            <DetailRow label="Simulated price">{formatMoney(price)}</DetailRow>
            <DetailRow label={`Estimated ${many}`}>{formatUnits(units)}</DetailRow>
            <DetailRow label="Commission">{formatMoney(0)}</DetailRow>
            {!buying && position ? (
              <DetailRow label="Estimated result">
                <span className={amount - Math.round((position.cost * units) / held) >= 0 ? "text-gain" : "text-loss"}>
                  {amount - Math.round((position.cost * units) / held) >= 0 ? "Gain of " : "Loss of "}
                  {formatMoney(Math.abs(amount - Math.round((position.cost * units) / held)))}
                </span>
              </DetailRow>
            ) : null}
            <DetailRow label="Available cash after" strong>{formatMoney(ledger.cash + (buying ? -amount : amount))}</DetailRow>
          </dl>
          <p className="mt-4 text-[14px] text-muted-foreground">
            Practice order at a simulated price, which can move before it fills. Investments can lose value.
          </p>
        </StepBody>
      ) : null}

      {step === "pin" ? (
        <PinPad title="Confirm with your PIN" subtitle="Use your practice PIN, never a real bank PIN." verify={(v) => v === pin} onDone={() => go("stage")} onCancel={() => go("review")} />
      ) : null}
    </FlowFrame>
  );
}

