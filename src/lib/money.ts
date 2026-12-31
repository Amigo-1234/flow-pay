import { brand } from "@/config/brand";

/** All amounts in the app are integer cents. Floats never touch a balance. */
export type Cents = number;

export const MAX_INTEGER_DIGITS = 7;

const formatter = new Intl.NumberFormat(brand.locale, {
  style: "currency",
  currency: brand.currency,
});
const wholeFormatter = new Intl.NumberFormat(brand.locale, {
  style: "currency",
  currency: brand.currency,
  maximumFractionDigits: 0,
});

export function formatMoney(cents: Cents) {
  return formatter.format(cents / 100);
}

/** Drops ".00" when there are no cents, for large friendly figures. */
export function formatShort(cents: Cents) {
  return cents % 100 === 0 ? wholeFormatter.format(cents / 100) : formatter.format(cents / 100);
}

/** Parses keypad text such as "1234.5" using integer maths only. */
export function parseCents(raw: string): Cents {
  const [whole = "", fraction = ""] = raw.replace(/[^\d.]/g, "").split(".");
  return Number(whole || "0") * 100 + Number((fraction + "00").slice(0, 2));
}

export function centsToRaw(cents: Cents): string {
  const whole = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? String(whole) : `${whole}.${String(rest).padStart(2, "0")}`;
}

/** Adds separators and the symbol while preserving a half-typed decimal. */
export function formatRaw(raw: string): string {
  const [whole, fraction] = raw.split(".");
  const grouped = (whole || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `$${grouped}${fraction === undefined ? "" : `.${fraction}`}`;
}

export type KeypadKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "." | "back";

/** Returns the next keypad value, or null when the key is not allowed. */
export function applyKey(raw: string, key: KeypadKey): string | null {
  if (key === "back") return raw.length <= 1 ? (raw === "0" ? null : "0") : raw.slice(0, -1);
  if (key === ".") return raw.includes(".") ? null : `${raw}.`;
  const [whole, fraction] = raw.split(".");
  if (fraction !== undefined) return fraction.length >= 2 ? null : raw + key;
  if (raw === "0") return key === "0" ? null : key;
  return whole.length >= MAX_INTEGER_DIGITS ? null : raw + key;
}
