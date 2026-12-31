"use client";

import { useMemo, useState, type ReactNode } from "react";
import { BasisToggle, HoldingRow, type Basis } from "@/components/home/investments";
import { AllocationDonut } from "@/components/charts/allocation-donut";
import { MonthlyBars } from "@/components/charts/monthly-bars";
import { CountingMoney } from "@/components/app/counting-money";
import { ScreenTitle, SectionTitle } from "@/components/app/screen";
import { Button } from "@/components/ui/button";
import { useMasked, usePortfolio } from "@/hooks/use-portfolio";
import { formatPercent, formatSigned, formatSignedPercent, type Cents } from "@/lib/money";
import { monthlyReturns } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { useUi } from "@/store/ui";

function Figure({ label, children, tone, detail }: { label: string; children: ReactNode; tone?: number; detail?: string }) {
  return (
    <div className="border-b py-3.5">
      <dt className="text-[14px] text-muted-foreground">{label}</dt>
      <dd className={cn("text-[19px] font-bold tracking-tight tabular-nums", tone !== undefined && (tone > 0 ? "text-gain" : tone < 0 ? "text-loss" : ""))}>{children}</dd>
      {detail ? <dd className="text-[13px] text-muted-foreground">{detail}</dd> : null}
    </div>
  );
}

export function PortfolioScreen() {
  const p = usePortfolio();
  const { hidden, show, signed } = useMasked();
  const chartNow = useUi((s) => s.chartNow);
  const setUi = useUi((s) => s.set);
  const [basis, setBasis] = useState<Basis>("total");
  const months = useMemo(() => monthlyReturns(p.transactions, chartNow, p.epoch), [p.transactions, chartNow, p.epoch]);
  const ranked = [...p.holdings].sort((a, b) => b.gainRatio - a.gainRatio);
  // Never list the same investment as both best and worst.
  const half = Math.min(3, Math.floor(ranked.length / 2));
  const best = ranked.slice(0, Math.max(half, ranked.length ? 1 : 0));
  const worst = half ? ranked.slice(-half).reverse() : [];
  const { ledger } = p;
  const part = (cents: Cents) => (hidden ? "" : `${formatPercent(p.profit ? cents / p.profit : 0)} of your total return`);

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-5xl lg:px-10">
      <ScreenTitle>Portfolio</ScreenTitle>
      <section aria-label="Summary" className="mt-3">
        <p className="text-[15px] font-medium text-muted-foreground">Current value</p>
        <p className="figure text-[clamp(40px,12vw,56px)] leading-[1.12]" data-testid="current-value">{hidden ? show(0) : <CountingMoney cents={p.total} />}</p>
        <p className="mt-1 text-[16px] font-semibold tabular-nums">
          <span className={p.profit >= 0 ? "text-gain" : "text-loss"}>
            {hidden ? formatSignedPercent(p.profitRatio) : `${formatSigned(p.profit)} (${formatPercent(p.profitRatio)})`}
          </span>{" "}
          <span className="font-medium text-muted-foreground">Total profit and loss</span>
        </p>
      </section>

      <div className="lg:grid lg:grid-cols-2 lg:gap-14">
        <section className="mt-7">
          <SectionTitle>Where your return comes from</SectionTitle>
          <dl className="mt-1 grid grid-cols-2 gap-x-8" data-testid="breakdown">
            <Figure label="Unrealized returns" tone={p.unrealized} detail="On what you still hold">{signed(p.unrealized)}</Figure>
            <Figure label="Realized returns" tone={ledger.realized} detail="Booked when you sold">{signed(ledger.realized)}</Figure>
            <Figure label="Dividend earnings" tone={ledger.dividends} detail={part(ledger.dividends)}>{signed(ledger.dividends)}</Figure>
            <Figure label="Interest earned" tone={ledger.interest} detail={part(ledger.interest)}>{signed(ledger.interest)}</Figure>
            <Figure label="Invested capital" detail="Cost of what you hold">{show(p.cost)}</Figure>
            <Figure label="Market value" detail="Of what you hold">{show(p.invested)}</Figure>
            <Figure label="Deposited" detail={ledger.withdrawn ? `${show(ledger.withdrawn)} withdrawn` : "Nothing withdrawn"}>{show(ledger.deposited)}</Figure>
            <Figure label="Cash and reserve" detail={`${show(ledger.reserve)} in reserve`}>{show(ledger.cash + ledger.reserve)}</Figure>
          </dl>
          <p className="mt-3 text-[13px] text-muted-foreground">Percentages compare your return with everything you deposited. Deposits and withdrawals never count as gains or losses.</p>
        </section>

        <section className="mt-9 lg:mt-7">
          <SectionTitle>Monthly performance</SectionTitle>
          <div className="panel mt-3 p-5"><MonthlyBars months={months} /></div>
        </section>
      </div>

      {p.total > 0 ? (
        <section className="mt-9">
          <SectionTitle>Allocation</SectionTitle>
          <div className="panel mt-3 p-5 lg:p-8"><AllocationDonut slices={p.allocation} total={p.total} /></div>
        </section>
      ) : null}

      {p.holdings.length ? (
        <>
          <div className="lg:grid lg:grid-cols-2 lg:gap-14">
            {[["Best performing", best], ["Worst performing", worst]].map(([title, items]) =>
              items.length ? (
                <section key={title as string} className="mt-9">
                  <SectionTitle>{title as string}</SectionTitle>
                  <div className="mt-1">{(items as typeof best).map((h) => <HoldingRow key={h.assetId} holding={h} basis="total" />)}</div>
                </section>
              ) : null,
            )}
          </div>
          <section className="mt-9">
            <SectionTitle action={<BasisToggle basis={basis} onChange={setBasis} />}>All holdings</SectionTitle>
            <div className="mt-1 lg:grid lg:grid-cols-2 lg:gap-x-14">{p.holdings.map((h) => <HoldingRow key={h.assetId} holding={h} basis={basis} />)}</div>
          </section>
        </>
      ) : (
        <div className="panel mt-9 p-6">
          <p className="text-[18px] font-bold">No investments yet</p>
          <p className="mt-1 text-[15px] text-muted-foreground">Your returns and allocation will build up here once you invest.</p>
          <Button size="md" className="mt-4" onClick={() => setUi({ flow: { type: "order", side: "buy" } })}>Choose an investment</Button>
        </div>
      )}
      <p className="mt-8 text-[13px] text-muted-foreground">Calculated from your practice trades at simulated prices. These are not actual earnings.</p>
    </div>
  );
}
