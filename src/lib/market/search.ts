import { assets, categoryLabel } from "./assets";

/** Matches name, symbol or category. Symbol matches come first. */
export function searchAssets(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return assets
    .filter((a) => `${a.name} ${a.symbol} ${categoryLabel(a.category)}`.toLowerCase().includes(q))
    .sort((a, b) => Number(b.id.startsWith(q)) - Number(a.id.startsWith(q)));
}
