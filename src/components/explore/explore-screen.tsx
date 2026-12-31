"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bitcoin, Building2, ChartCandlestick, ChevronRight, Gem, Landmark, Layers, type LucideIcon } from "lucide-react";
import { AssetRow, Rail } from "@/components/app/asset-row";
import { ScreenTitle, SectionTitle } from "@/components/app/screen";
import { SearchField } from "@/components/app/search-field";
import { Segmented } from "@/components/app/segmented";
import { Sheet } from "@/components/app/sheet";
import { assets, categories, type CategoryId } from "@/lib/market/assets";
import { dayChange, priceAt } from "@/lib/market/engine";
import { searchAssets } from "@/lib/market/search";
import { DAY } from "@/lib/dates";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";

const icons: Record<CategoryId, LucideIcon> = {
  stocks: ChartCandlestick, etfs: Layers, crypto: Bitcoin, realestate: Building2, fixed: Landmark, commodities: Gem,
};
const ofCategory = (id: CategoryId) => assets.filter((a) => a.category === id).map((a) => a.id);

const guides = [
  {
    title: "What a diversified portfolio looks like", minutes: 3,
    body: [
      "Diversifying means spreading money across investments that do not all move together. When one falls, others may hold steady.",
      "A broad fund such as an S&P 500 ETF is already spread across hundreds of companies. Bonds, property and gold add different kinds of movement.",
      "Open Portfolio to see your allocation. If one investment is a very large share of the total, its bad days become your bad days.",
    ],
  },
  {
    title: "Why prices fall, and what to do about it", minutes: 2,
    body: [
      "Falls are a normal part of investing. Even strong markets regularly have months with losses.",
      "Selling in a fall turns a paper loss into a real one. Whether that is right depends on why you bought and when you need the money.",
      "Money you will need within a few years is usually better kept as cash or in lower-risk investments.",
    ],
  },
  {
    title: "Spot an investment scam", minutes: 2,
    body: [
      "Guaranteed or unusually steady high returns are the clearest warning sign. Real investments can always lose value.",
      "Be careful with anyone who contacts you first, creates urgency, or asks for payment in cryptocurrency or gift cards.",
      "Before you invest real money, check that the firm is registered. In the United States you can search FINRA BrokerCheck and the SEC website for free.",
    ],
  },
];

export function ExploreScreen() {
  const { watchlist, viewed, epoch } = useAccount();
  const chartNow = useUi((s) => s.chartNow);
  const [autoFocus] = useState(() => useUi.getState().focusSearch);
  const [query, setQuery] = useState("");
  const [movers, setMovers] = useState<"gainers" | "losers">("gainers");
  const [guide, setGuide] = useState(guides[0]);
  const [reading, setReading] = useState(false);
  useEffect(() => useUi.getState().set({ focusSearch: false }), []);

  const { gainers, losers, trending } = useMemo(() => {
    const today = assets.map((a) => ({ id: a.id, move: dayChange(a.id, chartNow, epoch) })).sort((a, b) => b.move - a.move);
    const week = assets
      .map((a) => ({ id: a.id, move: Math.abs(priceAt(a, chartNow, epoch) / priceAt(a, chartNow - 7 * DAY, epoch) - 1) }))
      .sort((a, b) => b.move - a.move);
    return {
      gainers: today.filter((a) => a.move > 0).slice(0, 5).map((a) => a.id),
      losers: today.filter((a) => a.move < 0).reverse().slice(0, 5).map((a) => a.id),
      trending: week.slice(0, 6).map((a) => a.id),
    };
  }, [chartNow, epoch]);

  const results = searchAssets(query);
  const list = movers === "gainers" ? gainers : losers;

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-5xl lg:px-10">
      <ScreenTitle>Explore</ScreenTitle>
      <div className="sticky top-(--bar-top) z-20 -mx-5 flex bg-background px-5 py-2 lg:-mx-10 lg:px-10">
        <SearchField value={query} onChange={setQuery} placeholder="Search by name or symbol" label="Search investments" autoFocus={autoFocus} />
      </div>

      {query ? (
        <div className="mt-3 lg:max-w-2xl">
          {results.length ? results.map((a) => <AssetRow key={a.id} assetId={a.id} />) : (
            <div className="py-16 text-center">
              <p className="text-[18px] font-bold">Nothing matches “{query}”</p>
              <p className="mt-1 text-[15px] text-muted-foreground">Try a company, a symbol like AAPL, or a type like crypto.</p>
            </div>
          )}
        </div>
      ) : (
        <>
          <section className="mt-5">
            <SectionTitle>Trending</SectionTitle>
            <p className="text-[15px] text-muted-foreground">Biggest moves this week, up or down</p>
            <Rail ids={trending} />
          </section>

          <section className="mt-9">
            <SectionTitle>Categories</SectionTitle>
            <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-3">
              {categories.map((c) => {
                const Icon = icons[c.id];
                return (
                  <Link key={c.id} href={`/explore/${c.id}`} className="press panel p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Icon className="size-6 text-primary" strokeWidth={1.9} />
                    <span className="mt-4 block text-[16px] leading-tight font-bold">{c.label}</span>
                    <span className="mt-0.5 block text-[14px] leading-snug text-muted-foreground">{c.blurb}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          <div className="lg:grid lg:grid-cols-2 lg:gap-12">
            <section className="mt-9">
              <SectionTitle>Today’s movers</SectionTitle>
              <Segmented
                className="mt-3 mb-1" label="Movers" value={movers} onChange={setMovers}
                options={[{ value: "gainers", label: "Top gainers" }, { value: "losers", label: "Top losers" }]}
              />
              {list.length ? list.map((id) => <AssetRow key={id} assetId={id} />) : <p className="py-6 text-[15px] text-muted-foreground">None right now.</p>}
            </section>

            <section className="mt-9">
              <SectionTitle>Your watchlist</SectionTitle>
              <div className="mt-1">
                {watchlist.length ? watchlist.map((id) => <AssetRow key={id} assetId={id} />) : (
                  <p className="py-4 text-[15px] text-muted-foreground">Open any investment and tap the star to follow it here.</p>
                )}
              </div>
            </section>
          </div>

          {viewed.length ? (
            <section className="mt-9">
              <SectionTitle>Recently viewed</SectionTitle>
              <Rail ids={viewed} />
            </section>
          ) : null}

          <div className="lg:grid lg:grid-cols-2 lg:gap-12">
            <section className="mt-9">
              <SectionTitle action={<SeeAll href="/explore/stocks" label="See all US stocks" />}>Popular stocks</SectionTitle>
              <div className="mt-1">{ofCategory("stocks").slice(0, 5).map((id) => <AssetRow key={id} assetId={id} />)}</div>
            </section>
            <div>
              <section className="mt-9">
                <SectionTitle action={<SeeAll href="/explore/crypto" label="See all cryptocurrency" />}>Cryptocurrency</SectionTitle>
                <div className="mt-1">{ofCategory("crypto").map((id) => <AssetRow key={id} assetId={id} />)}</div>
              </section>
            </div>
          </div>
          <section className="mt-9">
            <SectionTitle action={<SeeAll href="/explore/etfs" label="See all ETFs" />}>ETFs</SectionTitle>
            <Rail ids={ofCategory("etfs")} />
          </section>

          <section className="mt-9 lg:max-w-2xl">
            <SectionTitle>Learn</SectionTitle>
            <div className="mt-1 divide-y">
              {guides.map((g) => (
                <button key={g.title} type="button" onClick={() => { setGuide(g); setReading(true); }} className="flex w-full items-center gap-4 py-4 text-left outline-none focus-visible:bg-muted">
                  <span className="flex-1">
                    <span className="block text-[17px] leading-snug font-semibold">{g.title}</span>
                    <span className="text-[14px] text-muted-foreground">{g.minutes} min read</span>
                  </span>
                  <ChevronRight className="size-5 text-muted-foreground" />
                </button>
              ))}
            </div>
          </section>
          <p className="mt-6 text-[13px] text-muted-foreground">Prices are simulated. Lists show price moves and are not recommendations.</p>
        </>
      )}
      <Sheet open={reading} onClose={() => setReading(false)} title={guide.title}>
        <div className="mt-4 grid gap-4 pb-4 text-[17px] leading-relaxed">{guide.body.map((p) => <p key={p}>{p}</p>)}</div>
      </Sheet>
    </div>
  );
}

function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} className="-mr-2 rounded-full px-2 py-2 text-[15px] font-semibold text-gain outline-none focus-visible:ring-2 focus-visible:ring-ring">See all</Link>
  );
}
