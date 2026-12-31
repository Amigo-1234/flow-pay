"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { AssetLogo } from "@/components/app/asset-logo";
import { CountingMoney } from "@/components/app/counting-money";
import { DetailRow } from "@/components/app/detail-row";
import { BackButton, SectionTitle } from "@/components/app/screen";
import { TransactionRow } from "@/components/app/transaction-row";
import { PerformanceChart } from "@/components/charts/performance-chart";
import { RangeTabs } from "@/components/charts/range-tabs";
import { Button } from "@/components/ui/button";
import { haptic } from "@/hooks/use-haptics";
import { useMasked, usePortfolio, useQuote } from "@/hooks/use-portfolio";
import { chartTime } from "@/lib/dates";
import { categoryLabel, mustAsset } from "@/lib/market/assets";
import { RANGE_LABEL, RANGE_MS, assetStats, priceSeries, type Range } from "@/lib/market/engine";
import { formatCompact, formatMoney, formatPercent, formatSigned, formatSignedPercent, formatUnits } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";

export function AssetScreen({ assetId }: { assetId: string }) {
  const asset = mustAsset(assetId);
  const { price } = useQuote(assetId);
  const { holdings, ledger, transactions, epoch, now } = usePortfolio();
  const { hidden, show, signed } = useMasked();
  const chartNow = useUi((s) => s.chartNow);
  const setUi = useUi((s) => s.set);
  const watched = useAccount((s) => s.watchlist.includes(assetId));
  const toggleWatch = useAccount((s) => s.toggleWatch);
  const [range, setRange] = useState<Range>("1D");
  const [active, setActive] = useState<number | null>(null);
  useEffect(() => useAccount.getState().markViewed(assetId), [assetId]);

  const history = useMemo(
    () => priceSeries(assetId, chartNow - (range === "ALL" ? 2 * RANGE_MS["1Y"] : RANGE_MS[range]), chartNow, epoch),
    [assetId, range, chartNow, epoch],
  );
  const points = useMemo(() => [...history.slice(0, -1), { t: now, v: price }], [history, now, price]);
  const stats = useMemo(() => assetStats(assetId, chartNow, epoch), [assetId, chartNow, epoch]);

  const index = active ?? points.length - 1;
  const change = points[index].v - points[0].v;
  const position = holdings.find((h) => h.assetId === assetId);
  const activity = transactions.filter((t) => t.assetId === assetId);
  const income = ledger.incomeByAsset.get(assetId) ?? 0;
  const realized = ledger.realizedByAsset.get(assetId) ?? 0;
  const label = range === "ALL" ? "Past 2 years" : RANGE_LABEL[range];

  const watch = () => {
    haptic(10);
    toggleWatch(assetId);
  };

  const statistics: [string, string][] = [
    ["Open", formatMoney(stats.open)],
    [asset.category === "crypto" || asset.category === "commodities" ? "Market value" : asset.category === "stocks" || asset.id === "o" ? "Market cap" : "Fund size", formatCompact(stats.marketValue)],
    ["Day’s low", formatMoney(Math.min(stats.dayLow, price))],
    ["Day’s high", formatMoney(Math.max(stats.dayHigh, price))],
    ["52-week low", formatMoney(Math.min(stats.yearLow, price))],
    ["52-week high", formatMoney(Math.max(stats.yearHigh, price))],
    [asset.category === "fixed" ? "Interest yield" : "Dividend yield", asset.yield ? formatPercent(asset.yield) : "None"],
    ["P/E ratio", asset.pe ? asset.pe.toFixed(1) : "Not applicable"],
  ];

  return (
    <div className="mx-auto max-w-xl px-5 pb-10 lg:max-w-5xl lg:px-10">
      <header className="flex items-center justify-between">
        <BackButton fallback="/explore" />
        <button
          type="button" onClick={watch} aria-pressed={watched} aria-label={watched ? "Remove from watchlist" : "Add to watchlist"}
          className="press -mr-2.5 grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <motion.span key={String(watched)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }}>
            <Star className={cn("size-6", watched && "fill-brand text-brand")} />
          </motion.span>
        </button>
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <div className="mt-2 flex items-center gap-3.5">
            <AssetLogo assetId={assetId} className="size-13" />
            <div>
              <h1 className="text-[20px] leading-tight font-bold tracking-tight">{asset.name}</h1>
              <p className="text-[15px] text-muted-foreground">{asset.symbol}, {categoryLabel(asset.category)}</p>
            </div>
          </div>
          <p className="figure mt-5 text-[clamp(40px,12vw,56px)] leading-[1.12]" data-testid="asset-price">
            <CountingMoney cents={points[index].v} instant={active !== null} />
          </p>
          <p className="mt-1 text-[16px] font-semibold tabular-nums">
            <span className={change >= 0 ? "text-gain" : "text-loss"}>{formatSigned(change)} ({formatPercent(change / points[0].v)})</span>{" "}
            <span className="font-medium text-muted-foreground">{label}</span>
          </p>
          <p className="text-[14px] text-muted-foreground">Simulated price per {asset.unit}</p>

          <div className="-mx-5 mt-1 lg:mx-0">
            <PerformanceChart
              label={`${asset.name} price, ${label.toLowerCase()}`} points={points} positive={price >= points[0].v} active={active} onActive={setActive}
              timeLabel={(t) => chartTime(t, range)} describe={(i) => `${chartTime(points[i].t, range)}, ${formatMoney(points[i].v)}`}
            />
          </div>
          <div className="mt-2"><RangeTabs value={range} onChange={(r) => { setActive(null); setRange(r); }} /></div>
        </div>

        <div className="min-w-0">
          <section className="mt-8 lg:mt-2" aria-labelledby="position">
            <SectionTitle id="position">Your holdings</SectionTitle>
            {position ? (
              <div className="panel mt-3 p-5" data-testid="position">
                <p className="figure text-[32px] leading-tight">{show(position.value)}</p>
                <p className="text-[15px] text-muted-foreground">{formatUnits(position.units)} {asset.symbol}</p>
                <dl className="mt-3 border-t pt-2">
                  <DetailRow label="Average purchase price">{show(position.averagePrice)}</DetailRow>
                  <DetailRow label="Amount invested">{show(position.cost)}</DetailRow>
                  <DetailRow label="Return on units held">
                    <span className={position.gain >= 0 ? "text-gain" : "text-loss"}>
                      {hidden ? formatSignedPercent(position.gainRatio) : `${formatSigned(position.gain)} (${formatPercent(position.gainRatio)})`}
                    </span>
                  </DetailRow>
                  {realized ? <DetailRow label="Booked from sales">{signed(realized)}</DetailRow> : null}
                  {income ? <DetailRow label="Income received">{show(income)}</DetailRow> : null}
                  <DetailRow label="Total return" strong>
                    <span className={position.gain + realized + income >= 0 ? "text-gain" : "text-loss"}>{signed(position.gain + realized + income)}</span>
                  </DetailRow>
                  <DetailRow label="Share of portfolio">{formatPercent(position.share)}</DetailRow>
                </dl>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <motion.div className="h-full origin-left rounded-full bg-brand" initial={{ scaleX: 0 }} animate={{ scaleX: position.share }} transition={{ type: "spring", stiffness: 140, damping: 26 }} />
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[15px] text-muted-foreground">You don’t own any {asset.symbol} yet. You have {show(ledger.cash)} to invest.</p>
            )}
          </section>

          <section className="mt-9">
            <SectionTitle>About</SectionTitle>
            <p className="mt-2 text-[16px] leading-relaxed">{asset.about}</p>
          </section>

          <section className="mt-9">
            <SectionTitle>Market statistics</SectionTitle>
            <dl className="mt-2 grid grid-cols-2 gap-x-8">
              {statistics.map(([name, value]) => (
                <div key={name} className="border-b py-3">
                  <dt className="text-[14px] text-muted-foreground">{name}</dt>
                  <dd className="text-[16px] font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13px] text-muted-foreground">All figures are simulated and are not market data.</p>
          </section>

          {activity.length ? (
            <section className="mt-9">
              <SectionTitle>Your {asset.symbol} activity</SectionTitle>
              <div className="mt-1">{activity.slice(0, 6).map((t) => <TransactionRow key={t.id} t={t} showDate />)}</div>
            </section>
          ) : null}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/94 pb-(--safe-bottom) backdrop-blur-xl lg:left-60">
        <div className="mx-auto flex max-w-xl gap-3 px-5 py-3 lg:max-w-5xl lg:justify-end lg:px-10">
          {position ? (
            <Button size="xl" variant="secondary" className="flex-1 lg:max-w-52" onClick={() => setUi({ flow: { type: "order", side: "sell", assetId } })}>Sell</Button>
          ) : null}
          <Button size="xl" className="flex-1 lg:max-w-52" onClick={() => setUi({ flow: { type: "order", side: "buy", assetId } })}>Buy</Button>
        </div>
      </div>
    </div>
  );
}
