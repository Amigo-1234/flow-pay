import { valueOf, type Cents, type Units } from "./money";
import { DAY } from "./dates";
import { categories, mustAsset, type CategoryId } from "./market/assets";
import { RANGE_MS, priceAt, times, type Point, type Range } from "./market/engine";
import type { Transaction } from "./types";

export interface Position {
  assetId: string;
  units: Units;
  /** Cost of the units still held, using average cost. */
  cost: Cents;
  firstBought: number;
}

export interface Ledger {
  cash: Cents;
  reserve: Cents;
  positions: Map<string, Position>;
  deposited: Cents;
  withdrawn: Cents;
  realized: Cents;
  dividends: Cents;
  interest: Cents;
  realizedByAsset: Map<string, Cents>;
  incomeByAsset: Map<string, Cents>;
  /** Profit or loss booked by each sale. */
  saleResult: Map<string, Cents>;
}

const emptyLedger = (): Ledger => ({
  cash: 0, reserve: 0, positions: new Map(), deposited: 0, withdrawn: 0, realized: 0,
  dividends: 0, interest: 0, realizedByAsset: new Map(), incomeByAsset: new Map(), saleResult: new Map(),
});

/** Failed and cancelled lines never moved anything. Pending withdrawals hold their cash. */
export const counts = (t: Transaction) => t.status === "completed" || t.status === "pending";

const add = (map: Map<string, number>, key: string, n: number) => map.set(key, (map.get(key) ?? 0) + n);

function apply(l: Ledger, t: Transaction) {
  switch (t.kind) {
    case "deposit": l.cash += t.amount; l.deposited += t.amount; break;
    case "withdrawal": l.cash -= t.amount; l.withdrawn += t.amount; break;
    case "dividend": l.cash += t.amount; l.dividends += t.amount; add(l.incomeByAsset, t.assetId!, t.amount); break;
    case "interest": l.cash += t.amount; l.interest += t.amount; if (t.assetId) add(l.incomeByAsset, t.assetId, t.amount); break;
    case "transfer": {
      const signed = t.to === "reserve" ? t.amount : -t.amount;
      l.cash -= signed; l.reserve += signed; break;
    }
    case "buy": {
      l.cash -= t.amount;
      const p = l.positions.get(t.assetId!);
      if (p) { p.units += t.units!; p.cost += t.amount; }
      else l.positions.set(t.assetId!, { assetId: t.assetId!, units: t.units!, cost: t.amount, firstBought: t.createdAt });
      break;
    }
    case "sell": {
      const p = l.positions.get(t.assetId!);
      if (!p) break;
      const cost = t.units! >= p.units ? p.cost : Math.round((p.cost * t.units!) / p.units);
      const result = t.amount - cost;
      l.cash += t.amount; l.realized += result;
      add(l.realizedByAsset, t.assetId!, result);
      l.saleResult.set(t.id, result);
      p.units -= t.units!; p.cost -= cost;
      if (p.units <= 0) l.positions.delete(t.assetId!);
      break;
    }
  }
}

const chronological = (transactions: Transaction[]) =>
  transactions.filter(counts).sort((a, b) => a.createdAt - b.createdAt);

export function replay(transactions: Transaction[]): Ledger {
  const l = emptyLedger();
  for (const t of chronological(transactions)) apply(l, t);
  return l;
}

function worth(l: Ledger, time: number, epoch: number) {
  let total = l.cash + l.reserve;
  for (const p of l.positions.values()) total += valueOf(p.units, priceAt(p.assetId, time, epoch));
  return total;
}

export interface Valued extends Position {
  price: Cents;
  value: Cents;
  gain: Cents;
  gainRatio: number;
  dayGain: Cents;
  dayRatio: number;
  averagePrice: Cents;
  share: number;
}

export function valuePortfolio(ledger: Ledger, transactions: Transaction[], now: number, epoch: number) {
  const holdings: Valued[] = [...ledger.positions.values()].map((p) => {
    const price = priceAt(p.assetId, now, epoch);
    const value = valueOf(p.units, price);
    // Units bought today are measured from what was paid, not from yesterday.
    const today = transactions.filter(
      (t) => t.assetId === p.assetId && counts(t) && t.createdAt > now - DAY && (t.kind === "buy" || t.kind === "sell"),
    );
    const flow = today.reduce((n, t) => n + (t.kind === "buy" ? t.amount : -t.amount), 0);
    const unitsBefore = p.units - today.reduce((n, t) => n + (t.kind === "buy" ? t.units! : -t.units!), 0);
    const before = valueOf(Math.max(0, unitsBefore), priceAt(p.assetId, now - DAY, epoch));
    const dayGain = value - before - flow;
    const dayBase = before + Math.max(0, flow);
    return {
      ...p, price, value,
      gain: value - p.cost, gainRatio: p.cost ? (value - p.cost) / p.cost : 0,
      dayGain, dayRatio: dayBase ? dayGain / dayBase : 0,
      averagePrice: Math.round(p.cost / (p.units / 1e8)), share: 0,
    };
  });
  const invested = holdings.reduce((n, h) => n + h.value, 0);
  const total = invested + ledger.cash + ledger.reserve;
  for (const h of holdings) h.share = total ? h.value / total : 0;
  holdings.sort((a, b) => b.value - a.value);

  const cost = holdings.reduce((n, h) => n + h.cost, 0);
  const unrealized = invested - cost;
  const income = ledger.dividends + ledger.interest;
  const profit = unrealized + ledger.realized + income;
  const allocation: { id: CategoryId | "cash"; label: string; value: Cents }[] = [
    ...categories.map((c) => ({
      id: c.id, label: c.label,
      value: holdings.filter((h) => mustAsset(h.assetId).category === c.id).reduce((n, h) => n + h.value, 0),
    })),
    { id: "cash" as const, label: "Cash and reserve", value: ledger.cash + ledger.reserve },
  ].filter((a) => a.value > 0);

  return {
    holdings, invested, total, cost, unrealized, income, profit,
    profitRatio: ledger.deposited ? profit / ledger.deposited : 0, allocation,
  };
}
export type Portfolio = ReturnType<typeof valuePortfolio>;

export interface Performance {
  points: Point[];
  /** Money added minus money withdrawn between the start and each point. */
  flows: Cents[];
  /** Deposits between the start and each point. */
  added: Cents[];
}

/**
 * Portfolio value over time. Deposits and withdrawals are tracked beside the
 * value so that returns never count money you moved as money you made.
 */
export function valueSeries(transactions: Transaction[], start: number, end: number, epoch: number, count = 121): Performance {
  const ordered = chronological(transactions);
  const l = emptyLedger();
  let i = 0;
  const first = ordered[0]?.createdAt ?? start;
  let flow = 0;
  let deposits = 0;
  const points: Point[] = [];
  const flows: Cents[] = [];
  const added: Cents[] = [];
  times(start, end, count).forEach((t, index) => {
    const until = Math.max(t, index === 0 ? first : t);
    for (; i < ordered.length && ordered[i].createdAt <= until; i++) {
      apply(l, ordered[i]);
      if (index === 0) continue;
      if (ordered[i].kind === "deposit") { flow += ordered[i].amount; deposits += ordered[i].amount; }
      if (ordered[i].kind === "withdrawal") flow -= ordered[i].amount;
    }
    points.push({ t, v: worth(l, t, epoch) });
    flows.push(flow);
    added.push(deposits);
  });
  return { points, flows, added };
}

export function returnAt({ points, flows, added }: Performance, index: number) {
  const change = points[index].v - points[0].v - flows[index];
  const base = points[0].v + added[index];
  return { change, ratio: base > 0 ? change / base : 0 };
}

export function rangeStart(range: Range, now: number, transactions: Transaction[]) {
  const first = transactions.filter(counts).reduce((n, t) => Math.min(n, t.createdAt), now);
  const start = range === "ALL" ? first : Math.max(first, now - RANGE_MS[range]);
  return Math.min(start, now - 60_000);
}

export interface MonthResult { key: number; label: string; name: string; change: Cents; ratio: number }

/** Return for each calendar month, newest last. */
export function monthlyReturns(transactions: Transaction[], now: number, epoch: number, months = 12): MonthResult[] {
  const first = transactions.filter(counts).reduce((n, t) => Math.min(n, t.createdAt), now);
  const out: MonthResult[] = [];
  for (let m = months - 1; m >= 0; m--) {
    const d = new Date(now);
    const begin = new Date(d.getFullYear(), d.getMonth() - m, 1).getTime();
    const finish = Math.min(now, new Date(d.getFullYear(), d.getMonth() - m + 1, 1).getTime());
    if (finish <= first) continue;
    const series = valueSeries(transactions, Math.max(begin, first), finish, epoch, 2);
    const date = new Date(begin);
    out.push({
      key: begin,
      label: date.toLocaleDateString("en-US", { month: "narrow" }),
      name: date.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      ...returnAt(series, 1),
    });
  }
  return out;
}
