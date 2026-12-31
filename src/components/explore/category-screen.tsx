"use client";

import { useMemo, useState } from "react";
import { AssetRow } from "@/components/app/asset-row";
import { SubScreen } from "@/components/app/screen";
import { Segmented } from "@/components/app/segmented";
import { assets, categories, type CategoryId } from "@/lib/market/assets";
import { dayChange, priceAt } from "@/lib/market/engine";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";

type Sort = "move" | "price" | "name";

export function CategoryScreen({ id }: { id: CategoryId }) {
  const category = categories.find((c) => c.id === id)!;
  const epoch = useAccount((s) => s.epoch);
  const now = useUi((s) => s.chartNow);
  const [sort, setSort] = useState<Sort>("move");
  const list = useMemo(() => {
    const items = assets.filter((a) => a.category === id);
    if (sort === "name") return items.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "price") return items.sort((a, b) => priceAt(b, now, epoch) - priceAt(a, now, epoch));
    return items.sort((a, b) => dayChange(b.id, now, epoch) - dayChange(a.id, now, epoch));
  }, [id, sort, now, epoch]);

  return (
    <SubScreen title={category.label} back="/explore" wide>
      <p className="mt-1 text-[16px] text-muted-foreground">{category.blurb}</p>
      <Segmented
        className="mt-5" label="Sort by" value={sort} onChange={setSort}
        options={[{ value: "move", label: "Today’s move" }, { value: "price", label: "Price" }, { value: "name", label: "Name" }]}
      />
      <div className="panel mt-4 px-4 py-1.5">{list.map((a) => <AssetRow key={a.id} assetId={a.id} />)}</div>
      <p className="mt-4 text-[13px] text-muted-foreground">Prices are simulated.</p>
    </SubScreen>
  );
}
