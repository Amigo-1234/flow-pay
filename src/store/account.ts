"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { brand } from "@/config/brand";
import { UNIT, formatMoney, formatUnits, unitsFor, valueOf, type Cents, type Units } from "@/lib/money";
import { assets, getAsset, mustAsset } from "@/lib/market/assets";
import { priceAt } from "@/lib/market/engine";
import { replay } from "@/lib/portfolio";
import {
  makeReference, seedNotifications, seedProfile, seedSettings, seedTransactions, seedViewed, seedWatchlist,
} from "@/lib/seed";
import type { AppNotification, Profile, Settings, Transaction } from "@/lib/types";

export type OrderOutcome = "success" | "failed";
export const MIN_ORDER: Cents = 100;
/** Practice withdrawals show as processing for this long before they complete. */
export const SETTLE_MS = 60_000;

interface AccountData {
  /** When this practice portfolio was opened. Simulated prices are measured from here. */
  epoch: number;
  profile: Profile;
  transactions: Transaction[];
  watchlist: string[];
  viewed: string[];
  notifications: AppNotification[];
  settings: Settings;
  balanceHidden: boolean;
  pin: string;
  /** Applied to the next order, then reset. */
  nextOutcome: OrderOutcome;
  /** Submissions already handled, so one confirmation can never post twice. */
  handledKeys: Record<string, string>;
}

export type Result<T = Transaction> = { ok: true; value: T } | { ok: false; error: string };

export interface OrderInput {
  key: string;
  assetId: string;
  side: "buy" | "sell";
  /** Exactly one of these fixes the order; the other follows the fill price. */
  amount?: Cents;
  units?: Units;
  /** Sells the whole position, leaving nothing behind from rounding. */
  all?: boolean;
}

interface AccountActions {
  deposit: (p: { key: string; amount: Cents; account: string }) => Result;
  withdraw: (p: { key: string; amount: Cents; account: string }) => Result;
  transfer: (p: { key: string; amount: Cents; to: "reserve" | "cash" }) => Result;
  placeOrder: (p: OrderInput) => Result;
  payDividend: () => Result;
  settleDue: (now: number) => void;
  cancelPending: (id: string) => void;
  toggleWatch: (assetId: string) => void;
  markViewed: (assetId: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  toggleBalance: () => void;
  setPin: (pin: string) => void;
  setNextOutcome: (o: OrderOutcome) => void;
  notify: (n: Pick<AppNotification, "topic" | "title" | "body" | "transactionId">) => void;
  markAllRead: () => void;
  startFresh: (cash: Cents) => void;
  restoreSample: () => void;
  resetAll: () => void;
}

function initialData(): AccountData {
  const epoch = Date.now();
  return {
    epoch,
    profile: seedProfile,
    transactions: seedTransactions(epoch),
    watchlist: seedWatchlist,
    viewed: seedViewed,
    notifications: seedNotifications(epoch),
    settings: seedSettings,
    balanceHidden: false,
    pin: brand.defaultPin,
    nextOutcome: "success",
    handledKeys: {},
  };
}

const fail = (error: string) => ({ ok: false as const, error });
const valid = (n: number | undefined) => n !== undefined && Number.isSafeInteger(n) && n > 0;

export const useAccount = create<AccountData & AccountActions>()(
  persist(
    (set, get) => {
      const line = (t: Pick<Transaction, "kind" | "amount"> & Partial<Transaction>): Transaction => ({
        id: crypto.randomUUID(), reference: makeReference(), status: "completed", createdAt: Date.now(), ...t,
      });
      const post = (t: Transaction, key?: string) => {
        set((s) => ({
          transactions: [t, ...s.transactions],
          handledKeys: key ? { ...s.handledKeys, [key]: t.id } : s.handledKeys,
        }));
        return { ok: true as const, value: t };
      };
      const handled = (key: string) => {
        const s = get();
        return s.transactions.find((t) => t.id === s.handledKeys[key]);
      };

      return {
        ...initialData(),

        deposit: ({ key, amount, account }) => {
          const done = handled(key);
          if (done) return { ok: true, value: done };
          if (!valid(amount)) return fail("Enter an amount above $0.");
          const t = line({ kind: "deposit", amount, account });
          post(t, key);
          get().notify({ topic: "funding", title: `${formatMoney(amount)} deposited`, body: "Ready to invest from your available cash.", transactionId: t.id });
          return { ok: true, value: t };
        },

        withdraw: ({ key, amount, account }) => {
          const done = handled(key);
          if (done) return { ok: true, value: done };
          if (!valid(amount)) return fail("Enter an amount above $0.");
          if (amount > replay(get().transactions).cash) return fail("That is more than your available cash.");
          const t = line({ kind: "withdrawal", amount, account, status: "pending", settlesAt: Date.now() + SETTLE_MS });
          post(t, key);
          get().notify({ topic: "funding", title: `Withdrawal of ${formatMoney(amount)} started`, body: `To ${account}.`, transactionId: t.id });
          return { ok: true, value: t };
        },

        transfer: ({ key, amount, to }) => {
          const done = handled(key);
          if (done) return { ok: true, value: done };
          if (!valid(amount)) return fail("Enter an amount above $0.");
          const { cash, reserve } = replay(get().transactions);
          if (to === "reserve" && amount > cash) return fail("That is more than your available cash.");
          if (to === "cash" && amount > reserve) return fail("That is more than your reserve.");
          return post(line({ kind: "transfer", amount, to }), key);
        },

        placeOrder: ({ key, assetId, side, amount, units, all }) => {
          const done = handled(key);
          if (done) return { ok: true, value: done };
          const s = get();
          const asset = getAsset(assetId);
          if (!asset) return fail("Choose an investment.");
          const price = priceAt(asset, Date.now(), s.epoch);
          const ledger = replay(s.transactions);
          const held = ledger.positions.get(assetId)?.units ?? 0;

          let fillUnits = units ?? 0;
          let fillAmount = amount ?? 0;
          if (all && side === "sell") {
            fillUnits = held;
            fillAmount = valueOf(held, price);
          } else if (amount !== undefined) {
            fillUnits = side === "buy" ? unitsFor(amount, price) : Math.min(held, Math.round((amount / price) * UNIT));
          } else {
            fillAmount = valueOf(fillUnits, price);
          }

          if (!valid(fillUnits) || !valid(fillAmount)) return fail("Enter an amount above $0.");
          if (side === "buy" && fillAmount < MIN_ORDER) return fail("The smallest order is $1.00.");
          if (side === "buy" && fillAmount > ledger.cash) return fail("That is more than your available cash.");
          if (side === "sell" && (fillUnits > held || (amount !== undefined && !all && amount > valueOf(held, price) + 1)))
            return fail(`You hold ${formatUnits(held)} ${asset.symbol}.`);

          const rejected = s.nextOutcome === "failed";
          const t = line({
            kind: side, assetId, amount: fillAmount, units: fillUnits, price,
            status: rejected ? "failed" : "completed",
            failureReason: rejected ? "The simulated market rejected this order. Nothing was bought or sold." : undefined,
          });
          post(t, key);
          set({ nextOutcome: "success" });
          get().notify({
            topic: "orders",
            title: rejected ? `Order rejected: ${asset.name}` : `Order filled: ${asset.name}`,
            body: rejected
              ? "No funds or units moved."
              : `You ${side === "buy" ? "bought" : "sold"} ${formatUnits(fillUnits)} ${asset.symbol} for ${formatMoney(fillAmount)}.`,
            transactionId: t.id,
          });
          return { ok: true, value: t };
        },

        payDividend: () => {
          const s = get();
          const now = Date.now();
          const paying = [...replay(s.transactions).positions.values()]
            .map((p) => {
              const a = mustAsset(p.assetId);
              return { a, amount: Math.round((valueOf(p.units, priceAt(a, now, s.epoch)) * a.yield) / 4) };
            })
            .filter((p) => p.amount > 0)
            .sort((x, y) => y.amount - x.amount);
          if (!paying.length) return fail("None of your holdings pay income.");
          const { a, amount } = paying[Math.floor(Math.random() * Math.min(4, paying.length))];
          const t = line({ kind: a.category === "fixed" ? "interest" : "dividend", assetId: a.id, amount });
          post(t);
          get().notify({
            topic: "income", title: `${a.category === "fixed" ? "Interest" : "Dividend"} from ${a.name}`,
            body: `${formatMoney(amount)} was added to your available cash.`, transactionId: t.id,
          });
          return { ok: true, value: t };
        },

        settleDue: (now) => {
          const due = get().transactions.filter((t) => t.status === "pending" && t.settlesAt && t.settlesAt <= now);
          if (!due.length) return;
          const ids = new Set(due.map((t) => t.id));
          set((s) => ({ transactions: s.transactions.map((t) => (ids.has(t.id) ? { ...t, status: "completed" } : t)) }));
          for (const t of due)
            get().notify({ topic: "funding", title: `Withdrawal of ${formatMoney(t.amount)} completed`, body: `To ${t.account}.`, transactionId: t.id });
        },

        cancelPending: (id) =>
          set((s) => ({
            transactions: s.transactions.map((t) => (t.id === id && t.status === "pending" ? { ...t, status: "cancelled" } : t)),
          })),

        toggleWatch: (id) =>
          set((s) => ({ watchlist: s.watchlist.includes(id) ? s.watchlist.filter((x) => x !== id) : [id, ...s.watchlist] })),
        markViewed: (id) => set((s) => ({ viewed: [id, ...s.viewed.filter((x) => x !== id)].slice(0, 8) })),

        updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        toggleBalance: () => set((s) => ({ balanceHidden: !s.balanceHidden })),
        setPin: (pin) => set({ pin }),
        setNextOutcome: (nextOutcome) => set({ nextOutcome }),

        notify: (n) =>
          set((s) =>
            s.settings.notifications[n.topic]
              ? { notifications: [{ ...n, id: crypto.randomUUID(), createdAt: Date.now(), read: false }, ...s.notifications].slice(0, 60) }
              : s,
          ),
        markAllRead: () =>
          set((s) => (s.notifications.some((n) => !n.read) ? { notifications: s.notifications.map((n) => ({ ...n, read: true })) } : s)),

        startFresh: (cash) => {
          const opening = cash > 0 ? [line({ kind: "deposit", amount: cash, account: "Opening practice funds" })] : [];
          set({ transactions: opening, notifications: [], handledKeys: {}, nextOutcome: "success" });
        },
        restoreSample: () => {
          const epoch = Date.now();
          set({ epoch, transactions: seedTransactions(epoch), notifications: seedNotifications(epoch), handledKeys: {}, nextOutcome: "success" });
        },
        resetAll: () => set(initialData()),
      };
    },
    {
      name: brand.storageKey,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // Drops references to assets that a later version might remove.
      merge: (saved, current) => {
        const s = { ...current, ...(saved as Partial<AccountData>) };
        const known = new Set(assets.map((a) => a.id));
        return { ...s, watchlist: s.watchlist.filter((id) => known.has(id)), viewed: s.viewed.filter((id) => known.has(id)) };
      },
    },
  ),
);
