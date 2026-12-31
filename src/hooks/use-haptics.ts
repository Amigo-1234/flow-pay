"use client";

import { useBank } from "@/store/bank";

/** Short vibration on devices that support it (most Android browsers). */
export function haptic(pattern: number | number[] = 8) {
  if (!useBank.getState().settings.haptics) return;
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
}
