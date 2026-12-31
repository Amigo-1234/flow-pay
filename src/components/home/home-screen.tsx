"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Bell, Eye, EyeOff, Plus, Search } from "lucide-react";
import { Rail } from "@/components/app/asset-row";
import { CountingMoney } from "@/components/app/counting-money";
import { PersonAvatar } from "@/components/app/person-avatar";
import { SectionTitle } from "@/components/app/screen";
import { PerformanceChart } from "@/components/charts/performance-chart";
import { RangeTabs } from "@/components/charts/range-tabs";
import { MASK, useMasked, usePortfolio } from "@/hooks/use-portfolio";
import { haptic } from "@/hooks/use-haptics";
import { chartTime } from "@/lib/dates";
import { RANGE_LABEL, type Range } from "@/lib/market/engine";
import { formatMoney, formatPercent, formatSigned, formatSignedPercent } from "@/lib/money";
import { rangeStart, returnAt, valueSeries } from "@/lib/portfolio";
import { cn } from "@/lib/utils";
import { useAccount } from "@/store/account";
import { useUi, type Flow } from "@/store/ui";
import { Investments } from "./investments";

const iconButton =
  "press relative grid size-11 place-items-center rounded-full border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring";

function greeting(now: number) {
  const hour = new Date(now).getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

const actions: { label: string; icon: typeof Plus; flow: Flow; main?: boolean }[] = [
  { label: "Deposit", icon: ArrowDownToLine, flow: { type: "deposit" } },
  { label: "Withdraw", icon: ArrowUpFromLine, flow: { type: "withdraw" } },
  { label: "Invest", icon: Plus, flow: { type: "order", side: "buy" }, main: true },
  { label: "Transfer", icon: ArrowLeftRight, flow: { type: "transfer" } },
];

export function HomeScreen() {
  const router = useRouter();
  const profile = useAccount((s) => s.profile);
  const watchlist = useAccount((s) => s.watchlist);
  const toggleBalance = useAccount((s) => s.toggleBalance);
  const unread = useAccount((s) => s.notifications.filter((n) => !n.read).length);
  const setUi = useUi((s) => s.set);
  const chartNow = useUi((s) => s.chartNow);
  const { total, profit, profitRatio, ledger, transactions, epoch, now } = usePortfolio();
  const { hidden, show } = useMasked();
  const [range, setRange] = useState<Range>("1D");
  const [active, setActive] = useState<number | null>(null);

  const history = useMemo(
    () => valueSeries(transactions, rangeStart(range, chartNow, transactions), chartNow, epoch),
    [transactions, range, chartNow, epoch],
  );
  // The newest point follows the live value between chart refreshes.
  const series = useMemo(() => {
    const points = [...history.points];
    points[points.length - 1] = { t: now, v: total };
    return { ...history, points };
  }, [history, now, total]);

  const last = series.points.length - 1;
  const index = active ?? last;
  const value = series.points[index].v;
  const result = returnAt(series, index);
  const overall = returnAt(series, last).change;
  const up = Math.round(result.change) >= 0;

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-6xl lg:px-10">
      <header className="flex items-center gap-3 py-1.5">
        <Link href="/profile" aria-label="Profile" className="press rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <PersonAvatar name={profile.name} image={profile.avatar} className="size-11" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] leading-tight text-muted-foreground">{greeting(now)}</p>
          <p className="truncate text-[17px] leading-tight font-bold">{profile.name.split(" ")[0]}</p>
        </div>
        <button type="button" aria-label="Search investments" className={iconButton} onClick={() => { setUi({ focusSearch: true }); router.push("/explore"); }}>
          <Search className="size-5" />
        </button>
        <Link href="/notifications" aria-label={`Notifications, ${unread} unread`} className={iconButton}>
          <Bell className="size-5" />
          {unread > 0 ? <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-card bg-loss-line" /> : null}
        </Link>
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-12">
        <div className="min-w-0">
          <section aria-label="Portfolio overview" className="mt-5">
            <button
              type="button" onClick={toggleBalance} aria-pressed={hidden} aria-label={hidden ? "Show values" : "Hide values"}
              className="-ml-2 inline-flex h-10 items-center gap-2 rounded-full px-2 text-[15px] font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <h1>Total portfolio value</h1>
              {hidden ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
            <div className="figure h-[1.12em] text-[clamp(44px,13.6vw,64px)] leading-[1.12]" data-testid="portfolio-value">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={hidden ? "hidden" : "shown"} className="block"
                  initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.16 }}
                >
                  {hidden ? `$${MASK}` : <CountingMoney cents={value} instant={active !== null} />}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="mt-1.5 text-[16px] font-semibold tabular-nums" data-testid="range-return">
              <span className={up ? "text-gain" : "text-loss"}>
                {hidden ? formatSignedPercent(result.ratio) : `${formatSigned(result.change)} (${formatPercent(result.ratio)})`}
              </span>{" "}
              <span className="font-medium text-muted-foreground">{RANGE_LABEL[range]}</span>
            </p>
          </section>

          <div className="-mx-5 mt-2 lg:mx-0">
            <PerformanceChart
              label={`Portfolio value, ${RANGE_LABEL[range].toLowerCase()}`} points={series.points} positive={overall >= 0}
              active={active} onActive={setActive} timeLabel={(t) => chartTime(t, range)}
              describe={(i) => `${chartTime(series.points[i].t, range)}, ${hidden ? "value hidden" : formatMoney(series.points[i].v)}`}
            />
          </div>
          <div className="mt-2"><RangeTabs value={range} onChange={(r) => { setActive(null); setRange(r); }} /></div>

          <dl className="mt-4 grid grid-cols-2 divide-x border-y">
            <div className="py-4 pr-4">
              <dt className="text-[14px] text-muted-foreground">Total returns</dt>
              <dd className={cn("mt-0.5 text-[19px] font-bold tracking-tight tabular-nums", profit >= 0 ? "text-gain" : "text-loss")} data-testid="total-returns">
                {hidden ? formatSignedPercent(profitRatio) : formatSigned(profit)}
                {hidden ? null : <span className="ml-1.5 text-[14px] font-semibold">{formatPercent(profitRatio)}</span>}
              </dd>
            </div>
            <div className="py-4 pl-5">
              <dt className="text-[14px] text-muted-foreground">Available cash</dt>
              <dd className="mt-0.5 text-[19px] font-bold tracking-tight tabular-nums" data-testid="available-cash">{show(ledger.cash)}</dd>
            </div>
          </dl>

          <div className="mt-6 grid grid-cols-4">
            {actions.map(({ label, icon: Icon, flow, main }) => (
              <button
                key={label} type="button" onClick={() => { haptic(10); setUi({ flow }); }}
                className="group press grid justify-items-center gap-2 rounded-2xl py-1 text-[14px] font-semibold outline-none"
              >
                <span className={cn(
                  "grid size-15 place-items-center rounded-full transition-colors group-focus-visible:ring-3 group-focus-visible:ring-ring/50",
                  main ? "bg-primary text-primary-foreground" : "border bg-card text-primary group-hover:bg-muted",
                )}>
                  <Icon className="size-[23px]" strokeWidth={2.1} />
                </span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-9 min-w-0 lg:mt-5"><Investments /></div>
      </div>

      {watchlist.length ? (
        <section className="mt-9">
          <SectionTitle action={<Link href="/explore" className="-mr-2 rounded-full px-2 py-2 text-[15px] font-semibold text-gain outline-none focus-visible:ring-2 focus-visible:ring-ring">Explore</Link>}>
            Your watchlist
          </SectionTitle>
          <Rail ids={watchlist} />
        </section>
      ) : null}
      <p className="mt-8 text-[13px] leading-relaxed text-muted-foreground">
        Prices, funds and returns are simulated. Past performance, simulated or real, does not predict future results.
      </p>
    </div>
  );
}
