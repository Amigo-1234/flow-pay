"use client";

import { useState } from "react";
import { AssetRow } from "@/components/app/asset-row";
import { SearchField } from "@/components/app/search-field";
import { usePortfolio } from "@/hooks/use-portfolio";
import { assets } from "@/lib/market/assets";
import { searchAssets } from "@/lib/market/search";
import { useAccount } from "@/store/account";

export function PickStep({ onPick }: { onPick: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const { holdings } = usePortfolio();
  const watchlist = useAccount((s) => s.watchlist);
  const held = holdings.map((h) => h.assetId);
  const watched = watchlist.filter((id) => !held.includes(id));
  const rest = assets.map((a) => a.id).filter((id) => !held.includes(id) && !watched.includes(id));
  const results = searchAssets(query);

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
      <div className="flex px-5 pt-2"><SearchField value={query} onChange={setQuery} placeholder="Name or symbol" label="Search investments" /></div>
      <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(var(--safe-bottom)+24px)]">
        {query ? (
          results.length ? results.map((a) => <AssetRow key={a.id} assetId={a.id} onPick={onPick} />)
          : <p className="py-12 text-center text-[16px] text-muted-foreground">Nothing matches “{query}”.</p>
        ) : (
          [["You own", held], ["Watchlist", watched], ["More to explore", rest]].map(([title, ids]) =>
            ids.length ? (
              <section key={title as string} className="mt-4">
                <h3 className="text-[15px] font-semibold text-muted-foreground">{title}</h3>
                {(ids as string[]).map((id) => <AssetRow key={id} assetId={id} onPick={onPick} />)}
              </section>
            ) : null,
          )
        )}
      </div>
    </div>
  );
}
