import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryScreen } from "@/components/explore/category-screen";
import { categories } from "@/lib/market/assets";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => categories.map(({ id }) => ({ category: id }));

const find = (id: string) => categories.find((c) => c.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).category)?.label ?? "Not found" };
}

export default async function Page({ params }: Props) {
  const category = find((await params).category);
  if (!category) notFound();
  return <CategoryScreen id={category.id} />;
}
