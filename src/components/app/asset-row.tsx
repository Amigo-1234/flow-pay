"use client";

import Link from "next/link";
import { Sparkline } from "@/components/charts/sparkline";
import { useQuote } from "@/hooks/use-portfolio";
import { mustAsset } from "@/lib/market/assets";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { AssetLogo } from "./asset-logo";
import { Change } from "./change";

export const rowClass =
  "-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors outline-none hover:bg-muted/70 focus-visible:bg-muted active:bg-muted";

/** Market row: name, today's shape, price and move. Links, or picks when given a handler. */
export function AssetRow({ assetId, onPick }: { assetId: string; onPick?: (id: string) => void }) {
  const a = mustAsset(assetId);
  const { price, change } = useQuote(assetId);
  const body = (
    <>
      <AssetLogo assetId={assetId} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[16px] leading-tight font-semibold">{a.name}</span>
        <span className="block text-[14px] text-muted-foreground">{a.symbol}</span>
      </span>
      <Sparkline assetId={assetId} positive={change >= 0} />
      <span className="w-[92px] shrink-0 text-right">
        <span className="block text-[16px] font-semibold tabular-nums">{formatMoney(price)}</span>
        <Change ratio={change} className="text-[14px]" />
      </span>
    </>
  );
  return onPick ? (
    <button type="button" className={rowClass} onClick={() => onPick(assetId)}>{body}</button>
  ) : (
    <Link href={`/asset/${assetId}`} className={rowClass}>{body}</Link>
  );
}

/** Compact card for horizontal rails. */
export function AssetCard({ assetId, className }: { assetId: string; className?: string }) {
  const a = mustAsset(assetId);
  const { price, change } = useQuote(assetId);
  return (
    <Link href={`/asset/${assetId}`} className={cn("press panel block w-[156px] shrink-0 snap-start p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <span className="flex items-center gap-2.5">
        <AssetLogo assetId={assetId} className="size-9" />
        <span className="min-w-0">
          <span className="block text-[15px] leading-tight font-bold">{a.symbol}</span>
          <span className="block truncate text-[13px] leading-tight text-muted-foreground">{a.name}</span>
        </span>
      </span>
      <Sparkline assetId={assetId} positive={change >= 0} className="my-4 h-10 w-full" />
      <span className="block text-[16px] font-semibold tabular-nums">{formatMoney(price)}</span>
      <Change ratio={change} className="text-[14px]" />
    </Link>
  );
}

export function Rail({ ids }: { ids: string[] }) {
  return (
    <div className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 lg:-mx-10 lg:scroll-px-10 lg:px-10">
      {ids.map((id) => <AssetCard key={id} assetId={id} />)}
    </div>
  );
}
