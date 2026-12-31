import type { Cents, Units } from "./money";

export type ThemePreference = "light" | "dark" | "system";

export interface Profile {
  name: string;
  email: string;
  phone: string;
  city: string;
  /** Resized data URL, or null for initials. */
  avatar: string | null;
}

export type TransactionKind =
  | "deposit"
  | "withdrawal"
  | "buy"
  | "sell"
  | "dividend"
  | "interest"
  | "transfer";
export type TransactionStatus = "completed" | "pending" | "failed" | "cancelled";

/**
 * One line of the portfolio ledger. Cash, holdings and every return figure are
 * derived by replaying these, so nothing can drift out of agreement.
 */
export interface Transaction {
  id: string;
  reference: string;
  kind: TransactionKind;
  status: TransactionStatus;
  amount: Cents;
  createdAt: number;
  assetId?: string;
  units?: Units;
  price?: Cents;
  /** Funding or destination account for deposits and withdrawals. */
  account?: string;
  /** Direction of a transfer between investing cash and the reserve. */
  to?: "reserve" | "cash";
  /** When a pending withdrawal completes. */
  settlesAt?: number;
  failureReason?: string;
}

export type NotificationTopic = "orders" | "funding" | "income" | "account";
export interface AppNotification {
  id: string;
  topic: NotificationTopic;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
  transactionId?: string;
}

export interface Settings {
  theme: ThemePreference;
  haptics: boolean;
  reduceMotion: boolean;
  notifications: Record<NotificationTopic, boolean>;
  hideBalanceOnOpen: boolean;
  hideAmounts: boolean;
  /** Withdrawals always ask for the PIN; this adds it to orders. */
  pinForOrders: boolean;
}
