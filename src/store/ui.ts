"use client";

import { create } from "zustand";
import type { Cents } from "@/lib/money";

export interface Flow {
  mode: "pay" | "request";
  amount: Cents;
  contactId?: string;
  note?: string;
}

interface UiState {
  hydrated: boolean;
  /** Keypad text on the payment screen. */
  raw: string;
  /** Person preselected from another screen. */
  payTo: string | null;
  flow: Flow | null;
  transactionId: string | null;
  walletSheet: "add" | "withdraw" | null;
  activityView: "activity" | "requests";
  set: (patch: Partial<Omit<UiState, "set">>) => void;
}

export const useUi = create<UiState>((set) => ({
  hydrated: false,
  raw: "0",
  payTo: null,
  flow: null,
  transactionId: null,
  walletSheet: null,
  activityView: "activity",
  set: (patch) => set(patch),
}));
