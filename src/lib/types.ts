import type { Cents } from "./money";

export type ThemePreference = "light" | "dark" | "system";
export type CardTheme = "midnight" | "emerald" | "pearl" | "purple";
export type Outcome = "success" | "pending" | "failed";

export interface Profile {
  name: string;
  username: string;
  email: string;
  phone: string;
  city: string;
  /** Resized data URL, or null for initials. */
  avatar: string | null;
}

export interface Contact {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  color: string;
  custom?: boolean;
}

export type TransactionKind =
  | "sent"
  | "received"
  | "deposit"
  | "withdrawal"
  | "card"
  | "savings";
export type TransactionStatus = "completed" | "pending" | "failed" | "cancelled";
export type SpendCategory =
  | "Friends & family"
  | "Food & drink"
  | "Groceries"
  | "Transport"
  | "Shopping"
  | "Bills & subscriptions";

export interface Transaction {
  id: string;
  reference: string;
  kind: TransactionKind;
  direction: "in" | "out";
  status: TransactionStatus;
  amount: Cents;
  fee: Cents;
  title: string;
  username?: string;
  contactId?: string;
  color?: string;
  note?: string;
  category?: SpendCategory;
  failureReason?: string;
  source: string;
  createdAt: number;
}

export interface MoneyRequest {
  id: string;
  contactId: string;
  name: string;
  username: string;
  color: string;
  amount: Cents;
  reason: string;
  status: "pending" | "accepted" | "declined" | "cancelled";
  createdAt: number;
  resolvedAt?: number;
}

export type NotificationTopic = "payments" | "requests" | "card" | "account";
export interface AppNotification {
  id: string;
  topic: NotificationTopic;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  transactionId?: string;
}

export interface CardSettings {
  theme: CardTheme;
  frozen: boolean;
  dailyLimit: Cents;
  purchaseLimit: Cents;
  online: boolean;
  contactless: boolean;
  international: boolean;
}

export interface Settings {
  theme: ThemePreference;
  haptics: boolean;
  reduceMotion: boolean;
  notifications: Record<NotificationTopic, boolean>;
  hideBalanceOnOpen: boolean;
  hideAmounts: boolean;
  requirePin: boolean;
}
