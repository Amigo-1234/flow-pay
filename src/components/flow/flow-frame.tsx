"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const slide = {
  enter: (d: number) => ({ x: d > 0 ? "100%" : "-28%", opacity: d > 0 ? 1 : 0.4 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? "-28%" : "100%", opacity: d > 0 ? 0.4 : 1 }),
};

/** Step state that remembers which way the user is moving. */
export function useSteps<S extends string>(order: readonly S[], first: S) {
  const [[step, direction], set] = useState<[S, number]>([first, 1]);
  const go = useCallback((next: S) => set(([now]) => [next, order.indexOf(next) - order.indexOf(now)]), [order]);
  return { step, direction, go };
}

export function FlowFrame({
  step, direction, title, first, onBack, bare, children, stage,
}: {
  step: string; direction: number; title: string; first: boolean; onBack: () => void;
  /** Hides the header, for steps with their own controls. */
  bare?: boolean;
  children: ReactNode;
  /** Replaces the steps with a full-screen outcome. */
  stage?: ReactNode;
}) {
  // Steps without a header, such as the PIN, handle Escape themselves.
  const escapes = !bare && !stage;
  useEffect(() => {
    if (!escapes) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && onBack();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [escapes, onBack]);

  return (
    <div className="relative h-full overflow-hidden">
      <AnimatePresence initial={false} custom={direction}>
        {stage ? stage : (
          <motion.section
            key={step} custom={direction} variants={slide} initial="enter" animate="center" exit="exit"
            transition={{ type: "spring", stiffness: 400, damping: 42 }}
            className="absolute inset-0 flex flex-col bg-background pt-(--bar-top)"
          >
            {bare ? null : (
              <header className="mx-auto grid w-full max-w-xl grid-cols-[44px_1fr_44px] items-center px-3 py-1">
                <button
                  type="button" onClick={onBack} aria-label={first ? "Close" : "Back"}
                  className="press grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {first ? <X className="size-6" /> : <ArrowLeft className="size-6" />}
                </button>
                <h2 className="text-center text-[17px] font-bold">{title}</h2>
              </header>
            )}
            {children}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Scrolling content with a fixed action at the bottom. */
export function StepBody({ children, action, disabled, onAction }: { children: ReactNode; action: string; disabled?: boolean; onAction: () => void }) {
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-4 pb-6">{children}</div>
      <div className="px-5 pt-3 pb-[calc(var(--safe-bottom)+16px)]">
        <Button size="xl" className="w-full" disabled={disabled} onClick={onAction}>{action}</Button>
      </div>
    </div>
  );
}
