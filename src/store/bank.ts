"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { brand } from "@/config/brand";
import { formatMoney, type Cents } from "@/lib/money";
import { DAY, dayKey } from "@/lib/dates";
import {
  AVATAR_COLORS, BALANCE_SOURCE, BANK_SOURCE, CARD_SOURCE, STARTING_BALANCE, STARTING_GOAL,
  STARTING_SAVINGS, makeReference, offers, seedCard, seedContacts, seedNotifications, seedProfile,
  seedRecents, seedRequests, seedSettings, seedTransactions, type Merchant,
} from "@/lib/seed";
import type {
  AppNotification, CardSettings, Contact, MoneyRequest, Outcome, Profile, Settings,
  Transaction,
} from "@/lib/types";

interface BankData {
  profile: Profile;
  balance: Cents;
  startingBalance: Cents;
  savings: Cents;
  savingsGoal: Cents;
  balanceHidden: boolean;
  transactions: Transaction[];
  contacts: Contact[];
  recentIds: string[];
  requests: MoneyRequest[];
  notifications: AppNotification[];
  card: CardSettings;
  activeOffer: string | null;
  settings: Settings;
  pin: string;
  /** Outcome applied to the next simulated payment, then reset to success. */
  nextOutcome: Outcome;
  /** Keys of submissions already handled, so one payment can never post twice. */
  handledKeys: Record<string, string>;
}

export type Result<T = Transaction> = { ok: true; value: T } | { ok: false; error: string };

interface BankActions {
  updateProfile: (patch: Partial<Profile>) => void;
  toggleBalance: () => void;
  deposit: (amount: Cents) => Result;
  withdraw: (amount: Cents) => Result;
  moveSavings: (amount: Cents, to: "savings" | "balance") => Result;
  setSavingsGoal: (goal: Cents) => void;
  sendPayment: (p: { key: string; contactId: string; amount: Cents; note: string }) => Result;
  settlePending: (id: string) => void;
  cancelPending: (id: string) => void;
  createRequest: (p: { key: string; contactId: string; amount: Cents; reason: string }) => Result<MoneyRequest>;
  resolveRequest: (id: string, status: "accepted" | "declined" | "cancelled") => void;
  addContact: (c: Omit<Contact, "id" | "color">) => Result<Contact>;
  purchase: (m: Merchant) => Result;
  updateCard: (patch: Partial<CardSettings>) => void;
  setOffer: (id: string | null) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setPin: (pin: string) => void;
  notify: (n: Pick<AppNotification, "topic" | "title" | "body" | "transactionId">) => void;
  markAllRead: () => void;
  simulateIncoming: (contactId: string, amount: Cents, note: string) => Result;
  setStartingBalance: (amount: Cents) => void;
  setNextOutcome: (o: Outcome) => void;
  restoreHistory: () => void;
  clearHistory: () => void;
  resetAll: () => void;
}

const uid = () => crypto.randomUUID();

function initialData(): BankData {
  const now = Date.now();
  return {
    profile: seedProfile,
    balance: STARTING_BALANCE,
    startingBalance: STARTING_BALANCE,
    savings: STARTING_SAVINGS,
    savingsGoal: STARTING_GOAL,
    balanceHidden: false,
    transactions: seedTransactions(now),
    contacts: seedContacts,
    recentIds: seedRecents,
    requests: seedRequests(now),
    notifications: seedNotifications(now),
    card: seedCard,
    activeOffer: null,
    settings: seedSettings,
    pin: brand.defaultPin,
    nextOutcome: "success",
    handledKeys: {},
  };
}

function makeTransaction(
  t: Pick<Transaction, "kind" | "direction" | "amount" | "title" | "source"> & Partial<Transaction>,
): Transaction {
  return {
    id: uid(),
    reference: makeReference(),
    status: "completed",
    fee: 0,
    createdAt: Date.now(),
    ...t,
  };
}

const fail = (error: string) => ({ ok: false as const, error });
const isValid = (amount: Cents) => Number.isSafeInteger(amount) && amount > 0;

export const useBank = create<BankData & BankActions>()(
  persist(
    (set, get) => {
      const post = (t: Transaction, patch: Partial<BankData> = {}) =>
        set((s) => ({ transactions: [t, ...s.transactions], ...patch }));

      return {
        ...initialData(),

        updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
        toggleBalance: () => set((s) => ({ balanceHidden: !s.balanceHidden })),

        deposit: (amount) => {
          if (!isValid(amount)) return fail("Enter an amount above $0.");
          const t = makeTransaction({
            kind: "deposit", direction: "in", amount, title: "Demo Bank",
            note: "Added from bank", source: BANK_SOURCE,
          });
          post(t, { balance: get().balance + amount });
          return { ok: true, value: t };
        },

        withdraw: (amount) => {
          if (!isValid(amount)) return fail("Enter an amount above $0.");
          if (amount > get().balance) return fail("That is more than your virtual balance.");
          const t = makeTransaction({
            kind: "withdrawal", direction: "out", amount, title: "Demo Bank",
            note: "Moved to bank", source: BALANCE_SOURCE,
          });
          post(t, { balance: get().balance - amount });
          return { ok: true, value: t };
        },

        moveSavings: (amount, to) => {
          const { balance, savings } = get();
          if (!isValid(amount)) return fail("Enter an amount above $0.");
          if (to === "savings" && amount > balance) return fail("That is more than your virtual balance.");
          if (to === "balance" && amount > savings) return fail("That is more than your savings.");
          const sign = to === "savings" ? 1 : -1;
          const t = makeTransaction({
            kind: "savings", direction: to === "savings" ? "out" : "in", amount, title: "Savings",
            note: to === "savings" ? "Moved to savings" : "Moved from savings",
            source: to === "savings" ? BALANCE_SOURCE : "Savings",
          });
          post(t, { balance: balance - sign * amount, savings: savings + sign * amount });
          return { ok: true, value: t };
        },

        setSavingsGoal: (savingsGoal) => set({ savingsGoal }),

        sendPayment: ({ key, contactId, amount, note }) => {
          const s = get();
          const existing = s.transactions.find((t) => t.id === s.handledKeys[key]);
          if (existing) return { ok: true, value: existing };
          const contact = s.contacts.find((c) => c.id === contactId);
          if (!contact) return fail("Choose a recipient.");
          if (!isValid(amount)) return fail("Enter an amount above $0.");
          if (amount > s.balance) return fail("Your virtual balance is too low for this payment.");

          const outcome = s.nextOutcome;
          const t = makeTransaction({
            kind: "sent", direction: "out", amount, title: contact.name, username: contact.username,
            contactId, color: contact.color, note: note.trim() || undefined,
            category: "Friends & family", source: BALANCE_SOURCE,
            status: outcome === "success" ? "completed" : outcome,
            failureReason:
              outcome === "failed" ? "The simulated network declined this payment." : undefined,
          });
          post(t, {
            // Pending payments hold the money; failed payments never take it.
            balance: outcome === "failed" ? s.balance : s.balance - amount,
            recentIds: [contactId, ...s.recentIds.filter((id) => id !== contactId)].slice(0, 8),
            nextOutcome: "success",
            handledKeys: { ...s.handledKeys, [key]: t.id },
          });
          get().notify({
            topic: "payments",
            title:
              outcome === "failed"
                ? `Payment to ${contact.name} failed`
                : outcome === "pending"
                  ? `Payment to ${contact.name} is pending`
                  : `You paid ${contact.name} ${formatMoney(amount)}`,
            body: outcome === "failed" ? "No virtual funds were taken." : note.trim() || "Simulated payment",
            transactionId: t.id,
          });
          return { ok: true, value: t };
        },

        settlePending: (id) =>
          set((s) => ({
            transactions: s.transactions.map((t) =>
              t.id === id && t.status === "pending" ? { ...t, status: "completed" } : t,
            ),
          })),

        cancelPending: (id) =>
          set((s) => {
            const t = s.transactions.find((x) => x.id === id);
            if (!t || t.status !== "pending") return s;
            return {
              balance: s.balance + t.amount + t.fee,
              transactions: s.transactions.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)),
            };
          }),

        createRequest: ({ key, contactId, amount, reason }) => {
          const s = get();
          const existing = s.requests.find((r) => r.id === s.handledKeys[key]);
          if (existing) return { ok: true, value: existing };
          const c = s.contacts.find((x) => x.id === contactId);
          if (!c) return fail("Choose someone to request from.");
          if (!isValid(amount)) return fail("Enter an amount above $0.");
          const r: MoneyRequest = {
            id: uid(), contactId, name: c.name, username: c.username, color: c.color, amount,
            reason: reason.trim(), status: "pending", createdAt: Date.now(),
          };
          set({
            requests: [r, ...s.requests],
            recentIds: [contactId, ...s.recentIds.filter((id) => id !== contactId)].slice(0, 8),
            handledKeys: { ...s.handledKeys, [key]: r.id },
          });
          get().notify({
            topic: "requests",
            title: `Request sent to ${c.name}`,
            body: `${formatMoney(amount)}${r.reason ? ` for ${r.reason}` : ""}`,
          });
          return { ok: true, value: r };
        },

        resolveRequest: (id, status) => {
          const s = get();
          const r = s.requests.find((x) => x.id === id);
          if (!r || r.status !== "pending") return;
          const requests = s.requests.map((x) =>
            x.id === id ? { ...x, status, resolvedAt: Date.now() } : x,
          );
          if (status !== "accepted") {
            set({ requests });
            if (status === "declined")
              get().notify({
                topic: "requests", title: `${r.name} declined your request`, body: formatMoney(r.amount),
              });
            return;
          }
          const t = makeTransaction({
            kind: "received", direction: "in", amount: r.amount, title: r.name, username: r.username,
            contactId: r.contactId, color: r.color, note: r.reason || "Request accepted",
            source: "Request accepted",
          });
          post(t, { requests, balance: s.balance + r.amount });
          get().notify({
            topic: "requests", title: `${r.name} paid your request`,
            body: `${formatMoney(r.amount)} added to your virtual balance`, transactionId: t.id,
          });
        },

        addContact: (input) => {
          const s = get();
          const username = input.username.replace(/^\$/, "").trim().toLowerCase();
          if (!input.name.trim()) return fail("Enter a name.");
          if (!/^[a-z0-9_]{2,20}$/.test(username))
            return fail("Use 2 to 20 letters, numbers or underscores for the $username.");
          if (username === s.profile.username || s.contacts.some((c) => c.username === username))
            return fail(`$${username} is already taken.`);
          const c: Contact = {
            ...input, name: input.name.trim(), username, id: uid(), custom: true,
            color: AVATAR_COLORS[s.contacts.length % AVATAR_COLORS.length],
          };
          set({ contacts: [...s.contacts, c] });
          return { ok: true, value: c };
        },

        purchase: (m) => {
          const s = get();
          const offer = offers.find((o) => o.id === s.activeOffer && o.merchant === m.name);
          const amount = offer ? m.amount - Math.round((m.amount * offer.percent) / 100) : m.amount;
          const spentToday = s.transactions
            .filter((t) => t.kind === "card" && t.status === "completed" && dayKey(t.createdAt) === dayKey(Date.now()))
            .reduce((sum, t) => sum + t.amount, 0);
          const reason = s.card.frozen
            ? "Your card is frozen."
            : m.channel === "Online" && !s.card.online
              ? "Online purchases are turned off."
              : m.channel === "Contactless" && !s.card.contactless
                ? "Contactless payments are turned off."
                : m.channel === "International" && !s.card.international
                  ? "International purchases are turned off."
                  : amount > s.card.purchaseLimit
                    ? `Over your ${formatMoney(s.card.purchaseLimit)} per-purchase limit.`
                    : spentToday + amount > s.card.dailyLimit
                      ? `Over your ${formatMoney(s.card.dailyLimit)} daily limit.`
                      : amount > s.balance
                        ? "Your virtual balance is too low."
                        : undefined;
          const t = makeTransaction({
            kind: "card", direction: "out", amount, title: m.name, category: m.category,
            note: offer ? `${m.channel}, ${offer.percent}% offer applied` : m.channel,
            source: CARD_SOURCE, status: reason ? "failed" : "completed", failureReason: reason,
          });
          post(t, reason ? {} : { balance: s.balance - amount, activeOffer: offer ? null : s.activeOffer });
          get().notify({
            topic: "card",
            title: reason ? `Card declined at ${m.name}` : `${formatMoney(amount)} at ${m.name}`,
            body: reason ?? "Simulated card purchase",
            transactionId: t.id,
          });
          return reason ? fail(reason) : { ok: true, value: t };
        },

        updateCard: (patch) => set((s) => ({ card: { ...s.card, ...patch } })),
        setOffer: (activeOffer) => set({ activeOffer }),
        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        setPin: (pin) => set({ pin }),

        notify: (n) =>
          set((s) =>
            s.settings.notifications[n.topic]
              ? {
                  notifications: [
                    { ...n, id: uid(), createdAt: Date.now(), read: false },
                    ...s.notifications,
                  ].slice(0, 60),
                }
              : s,
          ),
        markAllRead: () =>
          set((s) =>
            s.notifications.some((n) => !n.read)
              ? { notifications: s.notifications.map((n) => ({ ...n, read: true })) }
              : s,
          ),

        simulateIncoming: (contactId, amount, note) => {
          const s = get();
          const c = s.contacts.find((x) => x.id === contactId);
          if (!c) return fail("Choose who the payment is from.");
          if (!isValid(amount)) return fail("Enter an amount above $0.");
          const t = makeTransaction({
            kind: "received", direction: "in", amount, title: c.name, username: c.username,
            contactId, color: c.color, note: note.trim() || undefined, source: "Simulated incoming payment",
          });
          post(t, { balance: s.balance + amount });
          get().notify({
            topic: "payments", title: `${c.name} paid you ${formatMoney(amount)}`,
            body: note.trim() || "Simulated payment", transactionId: t.id,
          });
          return { ok: true, value: t };
        },

        setStartingBalance: (amount) => set({ startingBalance: amount, balance: amount }),
        setNextOutcome: (nextOutcome) => set({ nextOutcome }),
        restoreHistory: () =>
          set((s) => ({
            transactions: seedTransactions(Date.now()),
            balance: s.startingBalance,
            handledKeys: {},
          })),
        clearHistory: () =>
          set((s) => ({ transactions: [], balance: s.startingBalance, handledKeys: {} })),
        resetAll: () => set(initialData()),
      };
    },
    {
      name: brand.storageKey,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export const spendingWindow = 30;

/** Money that left for people, purchases and bills in the last 30 days. */
export function spendingFrom(transactions: Transaction[], now: number) {
  const today = dayKey(now);
  const days = Array.from({ length: spendingWindow }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (spendingWindow - 1 - i));
    return { day: d.getTime(), total: 0 };
  });
  const byDay = new Map(days.map((d) => [d.day, d]));
  const categories = new Map<string, number>();
  let total = 0;
  for (const t of transactions) {
    if (t.kind !== "sent" && t.kind !== "card") continue;
    if (t.status !== "completed" && t.status !== "pending") continue;
    if (now - t.createdAt > (spendingWindow + 1) * DAY) continue;
    const slot = byDay.get(dayKey(t.createdAt));
    if (!slot) continue;
    slot.total += t.amount;
    total += t.amount;
    const key = t.category ?? "Friends & family";
    categories.set(key, (categories.get(key) ?? 0) + t.amount);
  }
  return {
    total,
    days,
    categories: [...categories].map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount),
  };
}
