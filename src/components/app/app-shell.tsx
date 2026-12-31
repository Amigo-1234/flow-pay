"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Toaster } from "@/components/ui/sonner";
import { brand } from "@/config/brand";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { BottomNav, SideNav } from "./nav";
import { ShellSkeleton } from "./shell-skeleton";
import { TransactionSheet } from "./transaction-sheet";
import { WalletSheet } from "@/components/money/wallet-sheet";
import { FlowHost } from "@/components/flow/flow-host";
import { cn } from "@/lib/utils";

/** Always on top, on every screen, sheet and receipt. */
function DemoBadge() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--safe-top)+7px)] z-[100] flex justify-center">
      <p
        data-testid="demo-badge"
        className="pointer-events-none rounded-full bg-white/75 px-2.5 py-[3px] text-[11px] leading-4 font-medium tracking-normal text-black/70 backdrop-blur-md dark:bg-neutral-800/85 dark:text-white/75"
      >
        {brand.demoLabel}
      </p>
    </div>
  );
}

function useBoot() {
  useEffect(() => {
    const boot = async () => {
      await useBank.persist.rehydrate();
      const s = useBank.getState();
      // Writes the seeded account on first visit so its dates stay put.
      useBank.setState({ balanceHidden: s.settings.hideBalanceOnOpen || s.balanceHidden });
      useUi.getState().set({ hydrated: true });
    };
    void boot();
    // Keep several open tabs on the same balance.
    const onStorage = (e: StorageEvent) => {
      if (e.key === brand.storageKey && e.newValue) void useBank.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

function useDocumentTheme(brandTone: boolean) {
  const theme = useBank((s) => s.settings.theme);
  const reduceMotion = useBank((s) => s.settings.reduceMotion);
  const hydrated = useUi((s) => s.hydrated);
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const query = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && query.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
      root.dataset.tone = brandTone ? "brand" : "";
      root.dataset.motion = reduceMotion ? "reduce" : "";
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", brandTone ? brand.colors.primary : dark ? "#000000" : "#ffffff");
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [theme, reduceMotion, brandTone, hydrated]);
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
  const reduceMotion = useBank((s) => s.settings.reduceMotion);
  const onPay = pathname === "/pay";
  useBoot();
  useDocumentTheme(onPay);
  useVisualViewport();

  // Leaving a screen closes anything stacked above it.
  useEffect(() => {
    useUi.getState().set({ flow: null, transactionId: null, walletSheet: null });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
      <DemoBadge />
      {!onPay ? <div aria-hidden className="fixed inset-x-0 top-0 z-30 h-(--bar-top) bg-background lg:left-64" /> : null}
      <div inert={flowOpen} className="lg:pl-64">
        <SideNav brandTone={onPay} />
        <main className={cn("relative", !onPay && "pt-(--bar-top) pb-[calc(var(--nav-height)+24px)] lg:pb-16")}>
          {hydrated ? children : <ShellSkeleton pathname={pathname} />}
        </main>
        <BottomNav brandTone={onPay} />
      </div>
      {hydrated ? (
        <>
          <FlowHost />
          <TransactionSheet />
          <WalletSheet />
        </>
      ) : null}
      <Toaster position="top-center" offset={{ top: 40 }} mobileOffset={{ top: "calc(var(--safe-top) + 38px)" }} duration={2600} />
    </MotionConfig>
  );
}
