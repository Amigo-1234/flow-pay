import type { Cents } from "@/lib/money";
import { DAY } from "@/lib/dates";
import { assets, mustAsset, type Asset } from "./assets";

/**
 * Simulated prices as a pure function of asset and time. Several layers of
 * smooth noise, from years down to minutes, give realistic runs, dips and
 * recoveries. The same moment always has the same price, so charts, trades and
 * returns agree without storing any price history.
 *
 * Times are measured from the moment the practice portfolio was opened (epoch).
 */

const PERIODS = Array.from({ length: 18 }, (_, i) => 512 / 2 ** i);
const ANCHOR_DAYS = [0, 1, 7, 30, 90, 180, 365, 730];

/** Deterministic value between -1 and 1. */
function hash(n: number, seed: number) {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(seed + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 2_147_483_648 - 1;
}

function wave(days: number, seed: number, volatility: number) {
  let sum = 0;
  for (let k = 0; k < PERIODS.length; k++) {
    const x = days / PERIODS[k];
    const i = Math.floor(x);
    const f = x - i;
    const a = hash(i, seed * 31 + k);
    const b = hash(i + 1, seed * 31 + k);
    sum += (a + (b - a) * f * f * (3 - 2 * f)) * Math.sqrt(PERIODS[k]);
  }
  return sum * volatility * 0.62;
}

interface Model { seed: number; origin: number; corrections: number[] }

/** Offsets that bend the raw noise through each asset's stated performance. */
const models = new Map<string, Model>(
  assets.map((asset, i) => {
    const seed = i * 97 + 13;
    const origin = wave(0, seed, asset.volatility);
    const corrections = ANCHOR_DAYS.map((d, k) =>
      k === 0 ? 0 : -Math.log(1 + asset.performance[k - 1]) - (wave(-d, seed, asset.volatility) - origin),
    );
    return [asset.id, { seed, origin, corrections }];
  }),
);

function correctionAt(days: number, corrections: number[]) {
  if (days >= 0) return 0;
  const age = -days;
  const last = ANCHOR_DAYS.length - 1;
  for (let k = 1; k <= last; k++) {
    if (age <= ANCHOR_DAYS[k]) {
      const f = (age - ANCHOR_DAYS[k - 1]) / (ANCHOR_DAYS[k] - ANCHOR_DAYS[k - 1]);
      return corrections[k - 1] + (corrections[k] - corrections[k - 1]) * f;
    }
  }
  return corrections[last];
}

/** Simulated price in cents at a moment in time. */
export function priceAt(asset: Asset | string, time: number, epoch: number): Cents {
  const a = typeof asset === "string" ? mustAsset(asset) : asset;
  const { seed, origin, corrections } = models.get(a.id)!;
  const days = (time - epoch) / DAY;
  const log = wave(days, seed, a.volatility) - origin + correctionAt(days, corrections);
  return Math.max(1, Math.round(a.price * Math.exp(log)));
}

export const RANGES = ["1D", "1W", "1M", "3M", "1Y", "ALL"] as const;
export type Range = (typeof RANGES)[number];
export const RANGE_MS: Record<Exclude<Range, "ALL">, number> = {
  "1D": DAY, "1W": 7 * DAY, "1M": 30 * DAY, "3M": 90 * DAY, "1Y": 365 * DAY,
};
export const RANGE_LABEL: Record<Range, string> = {
  "1D": "Today", "1W": "Past week", "1M": "Past month", "3M": "Past 3 months", "1Y": "Past year", ALL: "All time",
};

export interface Point { t: number; v: Cents }

export function times(start: number, end: number, count: number) {
  return Array.from({ length: count }, (_, i) => Math.round(start + ((end - start) * i) / (count - 1)));
}

export function priceSeries(assetId: string, start: number, end: number, epoch: number, count = 121): Point[] {
  const asset = mustAsset(assetId);
  return times(start, end, count).map((t) => ({ t, v: priceAt(asset, t, epoch) }));
}

/** Change over the last 24 hours as a ratio. */
export function dayChange(assetId: string, now: number, epoch: number) {
  return priceAt(assetId, now, epoch) / priceAt(assetId, now - DAY, epoch) - 1;
}

export function assetStats(assetId: string, now: number, epoch: number) {
  const a = mustAsset(assetId);
  const day = priceSeries(assetId, now - DAY, now, epoch, 97).map((p) => p.v);
  const year = priceSeries(assetId, now - 365 * DAY, now, epoch, 366).map((p) => p.v);
  const price = day[day.length - 1];
  return {
    open: day[0],
    dayLow: Math.min(...day),
    dayHigh: Math.max(...day),
    yearLow: Math.min(...year, ...day),
    yearHigh: Math.max(...year, ...day),
    marketValue: (price / 100) * a.supply,
  };
}
