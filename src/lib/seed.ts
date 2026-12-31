import { DAY } from "./dates";
import { brand } from "@/config/brand";
import type {
  AppNotification,
  CardSettings,
  Contact,
  MoneyRequest,
  Profile,
  Settings,
  Transaction,
} from "./types";

/** Everything here is fictional. Phone numbers use the reserved 555-01xx range. */

export const STARTING_BALANCE = 1_285_075;
export const STARTING_SAVINGS = 240_000;
export const STARTING_GOAL = 500_000;

export const AVATAR_COLORS = [
  "#1F5FFF", "#C2256B", "#7A3FF2", "#B54708", "#0B7A75",
  "#C4320A", "#3B4CCA", "#8A3FFC", "#2E6B30", "#A8326E",
];

export const seedProfile: Profile = {
  name: "Idris Muftau",
  username: "amigo",
  email: "amigo@flowpay.example",
  phone: "(555) 010-0100",
  city: "Atlanta, GA",
  avatar: null,
};

const people: [string, string][] = [
  ["Maya Okafor", "mayaok"],
  ["Jordan Ellis", "jellis"],
  ["Sofia Reyes", "sofireyes"],
  ["Marcus Bennett", "marcusb"],
  ["Priya Nair", "priyan"],
  ["Tyler Brooks", "tbrooks"],
  ["Amara Johnson", "amaraj"],
  ["Daniel Kim", "dkim"],
  ["Chloe Martin", "chlomartin"],
  ["Kwame Asante", "kwame"],
  ["Hannah Weiss", "hweiss"],
  ["Luis Ortega", "luisortega"],
  ["Zoe Campbell", "zoec"],
  ["Ethan Park", "ethanpark"],
  ["Nia Walker", "niawalks"],
  ["Oliver Grant", "ogrant"],
  ["Leila Haddad", "leilah"],
  ["Caleb Foster", "calebf"],
];

export const seedContacts: Contact[] = people.map(([name, username], i) => ({
  id: `c-${username}`,
  name,
  username,
  email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
  phone: `(555) 010-01${String(i + 11).padStart(2, "0")}`,
  color: AVATAR_COLORS[i % AVATAR_COLORS.length],
}));

export const seedRecents = ["c-mayaok", "c-marcusb", "c-sofireyes", "c-dkim", "c-niawalks", "c-jellis"];

export const seedCard: CardSettings = {
  theme: "midnight",
  frozen: false,
  dailyLimit: 200_000,
  purchaseLimit: 100_000,
  online: true,
  contactless: true,
  international: false,
};

export const seedSettings: Settings = {
  theme: "light",
  haptics: true,
  reduceMotion: false,
  notifications: { payments: true, requests: true, card: true, account: true },
  hideBalanceOnOpen: false,
  hideAmounts: false,
  requirePin: true,
};

export const BALANCE_SOURCE = `${brand.name} balance`;
export const BANK_SOURCE = "Demo Bank •• 0000";
export const CARD_SOURCE = "Virtual card •• 2026";

type Row = [
  daysAgo: number,
  hour: number,
  minute: number,
  kind: Transaction["kind"],
  who: string,
  cents: number,
  note?: string,
  category?: Transaction["category"],
  status?: Transaction["status"],
];

const rows: Row[] = [
  [0, 0, 6, "card", "Corner Bakehouse", 1_185, "In store", "Food & drink"],
  [1, 19, 42, "sent", "mayaok", 4_250, "Dinner at Lucia's", "Friends & family"],
  [1, 13, 5, "card", "Greenway Market", 6_738, "In store", "Groceries"],
  [2, 21, 14, "received", "marcusb", 12_000, "Concert tickets"],
  [2, 8, 31, "card", "Metro Transit", 275, "Contactless", "Transport"],
  [3, 17, 20, "sent", "dkim", 6_000, "Pickup league fees", "Friends & family", "pending"],
  [4, 12, 48, "card", "Noodle Theory", 2_340, "In store", "Food & drink"],
  [5, 9, 0, "deposit", "Demo Bank", 150_000, "Added from bank"],
  [6, 20, 11, "sent", "sofireyes", 3_500, "Birthday gift for Ana", "Friends & family"],
  [7, 15, 27, "card", "Northline Outfitters", 12_899, "Online", "Shopping"],
  [8, 10, 3, "received", "niawalks", 2_800, "Brunch"],
  [9, 18, 55, "card", "Greenway Market", 8_412, "In store", "Groceries"],
  [10, 7, 45, "card", "Skylark Mobile", 4_500, "Online", "Bills & subscriptions"],
  [11, 22, 9, "sent", "tbrooks", 25_000, "Deposit for the cabin", "Friends & family", "failed"],
  [12, 14, 36, "withdrawal", "Demo Bank", 30_000, "Moved to bank"],
  [13, 11, 18, "sent", "jellis", 5_725, "Utilities, my half", "Friends & family"],
  [14, 9, 0, "received", "hweiss", 86_000, "Logo project, final invoice"],
  [15, 19, 2, "card", "Paper Moon Cinema", 3_150, "Online", "Shopping"],
  [16, 8, 24, "card", "Citrine Coffee", 640, "Contactless", "Food & drink"],
  [17, 16, 40, "sent", "amaraj", 8_000, "Studio time", "Friends & family"],
  [18, 12, 12, "card", "Swift Cab", 1_865, "Online", "Transport"],
  [19, 9, 0, "deposit", "Demo Bank", 150_000, "Added from bank"],
  [20, 20, 33, "received", "luisortega", 4_400, "Split the groceries"],
  [21, 13, 50, "card", "Greenway Market", 7_106, "In store", "Groceries"],
  [22, 18, 7, "sent", "mayaok", 2_200, "Taxi home", "Friends & family"],
  [23, 10, 29, "card", "Loop Streaming", 1_599, "Online", "Bills & subscriptions"],
  [24, 21, 45, "card", "Taqueria Sol", 2_975, "In store", "Food & drink"],
  [25, 17, 16, "savings", "Savings", 20_000, "Moved to savings"],
  [26, 12, 0, "received", "kwame", 15_000, "Camera lens"],
  [27, 15, 38, "card", "Fern & Field Home", 5_460, "Online", "Shopping"],
  [28, 19, 21, "sent", "zoec", 4_800, "Pottery class", "Friends & family"],
  [29, 9, 10, "card", "Bright Electric Co.", 9_324, "Online", "Bills & subscriptions"],
];

export function makeReference(seed?: number) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  let n = seed ?? 0;
  for (let i = 0; i < 8; i++) {
    if (seed === undefined) {
      out += alphabet[crypto.getRandomValues(new Uint8Array(1))[0] % alphabet.length];
    } else {
      n = (n * 1_103_515_245 + 12_345) % 2_147_483_648;
      out += alphabet[Math.floor(n / 65_536) % alphabet.length];
    }
  }
  return `${brand.referencePrefix}-${out.slice(0, 4)}-${out.slice(4)}`;
}

export function seedTransactions(now: number): Transaction[] {
  return rows
    .map(([ago, hour, minute, kind, who, amount, note, category, status], i) => {
      const contact = seedContacts.find((c) => c.username === who);
      const date = new Date(now - ago * DAY);
      date.setHours(hour, minute, 0, 0);
      const source =
        kind === "card" ? CARD_SOURCE : kind === "deposit" ? BANK_SOURCE : BALANCE_SOURCE;
      return {
        id: `seed-${i}`,
        reference: makeReference(i * 7919 + 101),
        kind,
        direction: kind === "received" || kind === "deposit" ? "in" : "out",
        status: status ?? "completed",
        amount,
        fee: 0,
        title: contact?.name ?? who,
        username: contact?.username,
        contactId: contact?.id,
        color: contact?.color,
        note,
        category,
        failureReason: status === "failed" ? "The simulated network declined this payment." : undefined,
        source,
        createdAt: Math.min(date.getTime(), now - 60_000),
      } satisfies Transaction;
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

function requestFrom(id: string, username: string, amount: number, reason: string, createdAt: number): MoneyRequest {
  const c = seedContacts.find((x) => x.username === username)!;
  return {
    id, contactId: c.id, name: c.name, username, color: c.color,
    amount, reason, status: "pending", createdAt,
  };
}

export function seedRequests(now: number): MoneyRequest[] {
  return [
    requestFrom("r-1", "ethanpark", 3_600, "Gas for the road trip", now - 26 * 3_600_000),
    requestFrom("r-2", "chlomartin", 7_500, "Your share of the Airfield tickets", now - 3 * DAY),
  ];
}

export function seedNotifications(now: number): AppNotification[] {
  return [
    {
      id: "n-1", topic: "payments", title: "Marcus Bennett paid you $120.00",
      body: "Concert tickets", createdAt: now - 2 * DAY, read: false, transactionId: "seed-3",
    },
    {
      id: "n-2", topic: "requests", title: "Request sent to Ethan Park",
      body: "$36.00 for gas for the road trip", createdAt: now - 26 * 3_600_000, read: false,
    },
    {
      id: "n-3", topic: "account", title: `Welcome to ${brand.name}`,
      body: "Everything here is simulated. Explore freely, no real money moves.",
      createdAt: now - 20 * DAY, read: true,
    },
  ].sort((a, b) => b.createdAt - a.createdAt) as AppNotification[];
}

export interface Merchant {
  name: string;
  channel: "In store" | "Online" | "Contactless" | "International";
  amount: number;
  category: NonNullable<Transaction["category"]>;
}

export const merchants: Merchant[] = [
  { name: "Citrine Coffee", channel: "Contactless", amount: 685, category: "Food & drink" },
  { name: "Greenway Market", channel: "In store", amount: 5_420, category: "Groceries" },
  { name: "Northline Outfitters", channel: "Online", amount: 14_800, category: "Shopping" },
  { name: "Atelier Lumen, Paris", channel: "International", amount: 9_250, category: "Shopping" },
  { name: "Halcyon Electronics", channel: "In store", amount: 129_900, category: "Shopping" },
];

export interface Offer {
  id: string;
  merchant: string;
  percent: number;
  title: string;
  detail: string;
  color: string;
}

export const offers: Offer[] = [
  { id: "o-coffee", merchant: "Citrine Coffee", percent: 15, title: "15% off", detail: "Any order at Citrine Coffee", color: "#B54708" },
  { id: "o-market", merchant: "Greenway Market", percent: 5, title: "5% off", detail: "Groceries at Greenway Market", color: "#2E6B30" },
  { id: "o-outfit", merchant: "Northline Outfitters", percent: 10, title: "10% off", detail: "Online at Northline Outfitters", color: "#3B4CCA" },
];
