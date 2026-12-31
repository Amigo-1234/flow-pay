import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssetScreen } from "@/components/asset/asset-screen";
import { assets, getAsset } from "@/lib/market/assets";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => assets.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const asset = getAsset((await params).id);
  return { title: asset ? `${asset.name} (${asset.symbol})` : "Not found" };
}

export default async function Page({ params }: Props) {
  const asset = getAsset((await params).id);
  if (!asset) notFound();
  return <AssetScreen assetId={asset.id} />;
}
