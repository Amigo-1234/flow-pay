import { brand } from "@/config/brand";

/** All money in the app is integer cents. Floats never touch a balance. */
export type Cents = number;
/** Asset units are integers scaled by 1e8, enough precision for fractional bitcoin. */
export type Units = number;
export const UNIT = 100_000_000;

export const MAX_INTEGER_DIGITS = 7;

const money = new Intl.NumberFormat(brand.locale, { style: "currency", currency: brand.currency });
const whole = new Intl.NumberFormat(brand.locale, {
  style: "currency", currency: brand.currency, maximumFractionDigits: 0,
});
const compact = new Intl.NumberFormat(brand.locale, {
  style: "currency", currency: brand.currency, notation: "compact", maximumFractionDigits: 2,
});
const percent = new Intl.NumberFormat(brand.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatMoney = (cents: Cents) => money.format(cents / 100);
export const formatShort = (cents: Cents) =>
  cents % 100 === 0 ? whole.format(cents / 100) : money.format(cents / 100);
export const formatCompact = (dollars: number) => compact.format(dollars);

const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "");
export const formatSigned = (cents: Cents) => `${sign(cents)}${formatMoney(Math.abs(cents))}`;
/** Takes a ratio: 0.0262 becomes "2.62%". */
export const formatPercent = (ratio: number) => `${percent.format(Math.abs(ratio) * 100)}%`;
export const formatSignedPercent = (ratio: number) => `${sign(Math.round(ratio * 10_000))}${formatPercent(ratio)}`;

export function formatUnits(units: Units) {
  const n = units / UNIT;
  const digits = n >= 1000 ? 2 : n >= 1 ? 4 : 6;
  return n.toLocaleString(brand.locale, { maximumFractionDigits: digits });
}

export const valueOf = (units: Units, price: Cents): Cents => Math.round((units / UNIT) * price);
export const unitsFor = (amount: Cents, price: Cents): Units => Math.floor((amount / price) * UNIT);

/** Parses typed text such as "1,234.5" to an integer with the given number of decimals. */
export function parseScaled(raw: string, decimals: number): number {
  const [int = "", fraction = ""] = raw.replace(/[^\d.]/g, "").split(".");
  return Number(int || "0") * 10 ** decimals + Number((fraction + "0".repeat(decimals)).slice(0, decimals) || "0");
}

export function scaledToRaw(value: number, decimals: number): string {
  const base = 10 ** decimals;
  const rest = value % base;
  const int = String(Math.floor(value / base));
  return rest === 0 ? int : `${int}.${String(rest).padStart(decimals, "0").replace(/0+$/, "")}`;
}

/** Keeps only what is allowed in an amount field, or returns null to reject the edit. */
export function cleanAmount(text: string, decimals: number): string | null {
  const raw = text.replace(/[^\d.]/g, "");
  if (!new RegExp(`^\\d*(\\.\\d{0,${decimals}})?$`).test(raw)) return null;
  const [int, fraction] = raw.split(".");
  const trimmed = int.replace(/^0+(?=\d)/, "");
  if (trimmed.length > MAX_INTEGER_DIGITS) return null;
  return fraction === undefined ? trimmed : `${trimmed || "0"}.${fraction}`;
}

/** Adds thousands separators while preserving a half-typed decimal. */
export function groupDigits(raw: string): string {
  const [int, fraction] = raw.split(".");
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}${fraction === undefined ? "" : `.${fraction}`}`;
}
