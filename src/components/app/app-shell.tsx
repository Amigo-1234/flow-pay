"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { brand } from "@/config/brand";
import { useAccount } from "@/store/account";
import { useUi } from "@/store/ui";
import { BottomNav, SideNav } from "./nav";
import { ShellSkeleton } from "./shell-skeleton";
import { TransactionSheet } from "./transaction-sheet";
import { FlowHost } from "@/components/flow/flow-host";

/** Stays above every screen, sheet and receipt. */
function PracticeLabel() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--safe-top)+7px)] z-[100] flex justify-center">
      <p
        data-testid="practice-label"
        className="flex items-center gap-1.5 rounded-full bg-background/80 px-2.5 py-0.5 text-[12px] leading-4 font-medium text-muted-foreground backdrop-blur-md"
      >
        <span className="size-1.5 rounded-full bg-brand" aria-hidden />
        {brand.practiceLabel}
      </p>
    </div>
  );
}

const TICK_MS = 4_000;
const CHART_MS = 60_000;

/** Moves simulated prices along and completes withdrawals that are due. */
function useMarketClock() {
  const hydrated = useUi((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const tick = () => {
      if (document.hidden) return;
      const now = Date.now();
      const ui = useUi.getState();
      ui.set(now - ui.chartNow >= CHART_MS ? { now, chartNow: now } : { now });
      useAccount.getState().settleDue(now);
    };
    const id = setInterval(tick, TICK_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [hydrated]);
}

function useBoot() {
  useEffect(() => {
    const boot = async () => {
      await useAccount.persist.rehydrate();
      const s = useAccount.getState();
      // Writes the sample portfolio on first visit so its dates and prices stay put.
      useAccount.setState({ balanceHidden: s.settings.hideBalanceOnOpen || s.balanceHidden });
      // A brand new portfolio opens at its exact starting value.
      const now = Math.max(Date.now(), s.epoch);
      const start = now - s.epoch < 5_000 ? s.epoch : now;
      useAccount.getState().settleDue(now);
      useUi.getState().set({ hydrated: true, now: start, chartNow: start });
    };
    void boot();
    // Keep several open tabs on the same portfolio.
    const onStorage = (e: StorageEvent) => {
      if (e.key === brand.storageKey && e.newValue) void useAccount.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

function useDocumentTheme() {
  const theme = useAccount((s) => s.settings.theme);
  const reduceMotion = useAccount((s) => s.settings.reduceMotion);
  const hydrated = useUi((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const query = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && query.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
      root.dataset.motion = reduceMotion ? "reduce" : "";
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", dark ? "#0a0f0d" : "#f7f9f8");
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [theme, reduceMotion, hydrated]);
}

/** Tracks the space above the on-screen keyboard for full-screen views. */
function useVisualViewport() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () =>
      document.documentElement.style.setProperty("--vvh", `${Math.round(vv.height)}px`);
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, []);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hydrated = useUi((s) => s.hydrated);
  const flowOpen = useUi((s) => s.flow !== null);
  const reduceMotion = useAccount((s) => s.settings.reduceMotion);
  useBoot();
  useMarketClock();
  useDocumentTheme();
  useVisualViewport();

  // Leaving a screen closes anything stacked above it.
  useEffect(() => {
    useUi.getState().set({ flow: null, transactionId: null });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      <PracticeLabel />
      <div aria-hidden className="fixed inset-x-0 top-0 z-30 h-(--bar-top) bg-background lg:left-60" />
      <div inert={flowOpen} className="lg:pl-60">
        <SideNav />
        <main className="relative pt-(--bar-top) pb-[calc(var(--nav-height)+28px)] lg:pb-16">
          {hydrated ? children : <ShellSkeleton />}
        </main>
        <BottomNav />
      </div>
      {hydrated ? (
        <>
          <FlowHost />
          <TransactionSheet />
        </>
      ) : null}
      <Toaster position="top-center" offset={{ top: 40 }} mobileOffset={{ top: "calc(var(--safe-top) + 38px)" }} duration={2600} />
    </MotionConfig>
  );
}
