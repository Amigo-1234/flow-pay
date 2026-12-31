import { brand } from "@/config/brand";
import { DAY } from "./dates";
import { priceAt } from "./market/engine";
import { UNIT, unitsFor, valueOf, type Cents } from "./money";
import type { AppNotification, Profile, Settings, Transaction } from "./types";

/** Everything here is fictional. The phone number uses the reserved 555-01xx range. */

export const seedProfile: Profile = {
  name: "Idris Muftau",
  email: "idris@example.com",
  phone: "(555) 010-0100",
  city: "Atlanta, GA",
  avatar: null,
};

export const seedSettings: Settings = {
  theme: "light",
  haptics: true,
  reduceMotion: false,
  notifications: { orders: true, funding: true, income: true, account: true },
  hideBalanceOnOpen: false,
  hideAmounts: false,
  pinForOrders: false,
};

export const seedWatchlist = ["googl", "qqq", "sol", "xag"];
export const seedViewed = ["nvda", "btc", "voo", "googl"];

export const fundingSources = [
  { id: "checking", name: "Practice checking", detail: "Ending 0000" },
  { id: "savings", name: "Practice savings", detail: "Ending 0001" },
  { id: "wire", name: "Practice wire", detail: "Ending 0002" },
] as const;

type Row =
  | [days: number, kind: "deposit" | "withdrawal", amount: Cents, account: string]
  | [days: number, kind: "buy", assetId: string, amount: Cents]
  | [days: number, kind: "sell", assetId: string, portion: number]
  | [days: number, kind: "dividend" | "interest", assetId: string, amount: Cents]
  | [days: number, kind: "transfer", amount: Cents];

const CHECKING = "Practice checking, ending 0000";
const SAVINGS = "Practice savings, ending 0001";

const rows: Row[] = [
  [421.3, "deposit", 1_000_000, CHECKING],
  [420.9, "buy", "voo", 400_000],
  [418.2, "buy", "aapl", 220_000],
  [402.6, "buy", "msft", 200_000],
  [371.4, "deposit", 850_000, CHECKING],
  [370.8, "buy", "nvda", 400_000],
  [355.1, "buy", "btc", 260_000],
  [333.7, "dividend", "voo", 1_910],
  [322.4, "buy", "meta", 120_000],
  [301.5, "deposit", 600_000, CHECKING],
  [300.7, "buy", "xau", 170_000],
  [288.2, "buy", "amzn", 180_000],
  [276.9, "buy", "sol", 90_000],
  [262.3, "buy", "vnq", 200_000],
  [243.6, "dividend", "voo", 1_935],
  [231.2, "deposit", 650_000, SAVINGS],
  [230.5, "buy", "nvda", 230_000],
  [221.8, "buy", "bnd", 180_000],
  [214.4, "sell", "sol", 1],
  [203.1, "buy", "tsla", 160_000],
  [190.6, "interest", "bnd", 571],
  [178.3, "buy", "eth", 170_000],
  [171.9, "dividend", "vnq", 1_897],
  [152.6, "dividend", "voo", 1_958],
  [146.2, "deposit", 500_000, CHECKING],
  [145.4, "buy", "voo", 240_000],
  [132.7, "buy", "aapl", 120_000],
  [128.5, "interest", "bnd", 574],
  [104.8, "sell", "meta", 1],
  [97.3, "transfer", 100_000],
  [83.2, "buy", "tsla", 130_000],
  [80.1, "dividend", "vnq", 2_076],
  [71.6, "deposit", 600_000, CHECKING],
  [70.9, "buy", "btc", 190_000],
  [61.4, "dividend", "voo", 3_236],
  [58.3, "withdrawal", 120_000, CHECKING],
  [49.7, "buy", "msft", 110_000],
  [36.2, "interest", "bnd", 578],
  [33.5, "sell", "nvda", 0.18],
  [27.8, "deposit", 250_000, CHECKING],
  [26.1, "buy", "amzn", 100_000],
  [17.4, "dividend", "aapl", 468],
  [12.6, "dividend", "msft", 663],
  [8.3, "buy", "xau", 60_000],
  [5.2, "interest", "bnd", 579],
  [2.4, "buy", "voo", 150_000],
];

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeReference(seed?: number) {
  let out = "";
  let n = seed ?? 0;
  for (let i = 0; i < 8; i++) {
    if (seed === undefined) n = crypto.getRandomValues(new Uint32Array(1))[0];
    else n = (n * 1_103_515_245 + 12_345) % 2_147_483_648;
    out += REFERENCE_ALPHABET[Math.floor(n / 65_536) % REFERENCE_ALPHABET.length];
  }
  return `${brand.referencePrefix}-${out.slice(0, 4)}-${out.slice(4)}`;
}

/** Builds the sample ledger. Every trade fills at the simulated price for its moment. */
export function seedTransactions(epoch: number): Transaction[] {
  const held = new Map<string, number>();
  const out = rows.map((row, i): Transaction => {
    const createdAt = epoch - Math.round(row[0] * DAY);
    const base = { id: `seed-${i}`, reference: makeReference(i * 7919 + 101), status: "completed" as const, createdAt };
    switch (row[1]) {
      case "deposit":
      case "withdrawal":
        return { ...base, kind: row[1], amount: row[2], account: row[3] };
      case "transfer":
        return { ...base, kind: "transfer", amount: row[2], to: "reserve" };
      case "dividend":
      case "interest":
        return { ...base, kind: row[1], assetId: row[2], amount: row[3] };
      case "buy": {
        const price = priceAt(row[2], createdAt, epoch);
        const units = unitsFor(row[3], price);
        held.set(row[2], (held.get(row[2]) ?? 0) + units);
        return { ...base, kind: "buy", assetId: row[2], amount: row[3], price, units };
      }
      case "sell": {
        const price = priceAt(row[2], createdAt, epoch);
        const owned = held.get(row[2]) ?? 0;
        const units = row[3] === 1 ? owned : Math.round((owned * row[3]) / (UNIT / 1000)) * (UNIT / 1000);
        held.set(row[2], owned - units);
        return { ...base, kind: "sell", assetId: row[2], amount: valueOf(units, price), price, units };
      }
    }
  });
  return out.reverse();
}

export function seedNotifications(epoch: number): AppNotification[] {
  const at = (days: number) => epoch - Math.round(days * DAY);
  const id = (kind: Row[1], days: number) => `seed-${rows.findIndex((r) => r[1] === kind && r[0] === days)}`;
  return [
    { id: "n-1", topic: "orders", title: "Order filled: Vanguard S&P 500", body: "You invested $1,500.00 in VOO.", createdAt: at(2.4), read: false, transactionId: id("buy", 2.4) },
    { id: "n-2", topic: "income", title: "Interest from Vanguard Total Bond", body: "$5.79 was added to your available cash.", createdAt: at(5.2), read: false, transactionId: id("interest", 5.2) },
    { id: "n-3", topic: "income", title: "Dividend from Microsoft", body: "$6.63 was added to your available cash.", createdAt: at(12.6), read: true, transactionId: id("dividend", 12.6) },
    { id: "n-4", topic: "account", title: "Your practice portfolio is open", body: "Prices, funds and returns are simulated, so you can learn without risk.", createdAt: at(421.3), read: true },
  ];
}
