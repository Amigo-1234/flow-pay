"use client";

import { create } from "zustand";

export type Flow =
  | { type: "deposit" | "withdraw" | "transfer" }
  | { type: "order"; side: "buy" | "sell"; assetId?: string };

interface UiState {
  hydrated: boolean;
  /** Live clock for simulated prices, updated every few seconds. */
  now: number;
  /** Slower clock for charts and sparklines. */
  chartNow: number;
  flow: Flow | null;
  transactionId: string | null;
  focusSearch: boolean;
  set: (patch: Partial<Omit<UiState, "set">>) => void;
}

export const useUi = create<UiState>((set) => ({
  hydrated: false,
  now: 0,
  chartNow: 0,
  flow: null,
  transactionId: null,
  focusSearch: false,
  set: (patch) => set(patch),
}));
