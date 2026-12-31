"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PersonAvatar } from "@/components/app/person-avatar";
import { Button } from "@/components/ui/button";
import { haptic } from "@/hooks/use-haptics";
import { fullDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { Contact, MoneyRequest, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

const PROCESSING_MS = 1700;
type Phase = "processing" | "success" | "pending" | "failed";

const RING = 2 * Math.PI * 54;

/** The spinner's arc closes into a full ring, then the mark is drawn inside it. */
function StatusRing({ phase }: { phase: Phase }) {
  const settled = phase !== "processing";
  const mark =
    phase === "success" ? "M38 62.5 53.5 78 84 46" : phase === "failed" ? "M44 44 76 76M76 44 44 76" : "M60 38V62L75 71";
  return (
    <motion.svg
      viewBox="0 0 120 120" className="size-36" aria-hidden
      animate={{ scale: settled ? [1, 1.12, 1] : 1 }}
      transition={{ duration: 0.5, times: [0, 0.4, 1], ease: "easeOut" }}
    >
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="7" opacity="0.12" />
      <motion.g
        animate={settled ? { rotate: 720 } : { rotate: 700 }}
        transition={settled ? { duration: 0.3 } : { duration: PROCESSING_MS / 1000 + 0.2, ease: "linear" }}
      >
        <motion.circle
          cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round"
          strokeDasharray={RING}
          initial={{ strokeDashoffset: RING * 0.8 }}
          animate={{ strokeDashoffset: settled ? 0 : [RING * 0.8, RING * 0.45, RING * 0.72] }}
          transition={settled ? { duration: 0.35, ease: "easeOut" } : { duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.g>
      {settled ? (
        <>
          <motion.circle
            cx="60" cy="60" r="57.5" fill="currentColor"
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ delay: 0.12, type: "spring", stiffness: 260, damping: 22 }}
          />
          <motion.path
            d={mark} fill="none" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round"
            className={phase === "failed" ? "stroke-background" : "stroke-brand"}
            initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 0.32, duration: 0.38, ease: [0.3, 0.8, 0.3, 1], opacity: { delay: 0.32, duration: 0.01 } }}
          />
        </>
      ) : null}
    </motion.svg>
  );
}

const rise = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.34 + i * 0.07, type: "spring", stiffness: 320, damping: 30 } as const,
});

function Line({ label, children, i }: { label: string; children: ReactNode; i: number }) {
  return (
    <motion.div {...rise(i)} className="flex items-baseline justify-between gap-6 py-2 text-[16px]">
      <dt className="opacity-70">{label}</dt>
      <dd className="min-w-0 text-right font-semibold break-words">{children}</dd>
    </motion.div>
  );
}

export function OutcomeStage({
  paying, contact, amount, receipt, onProcessed, onFinish,
}: {
  paying: boolean; contact: Contact; amount: number;
  receipt: Transaction | MoneyRequest | null;
  onProcessed: () => void;
  onFinish: (details: boolean) => void;
}) {
  const latest = useRef(onProcessed);
  useEffect(() => {
    latest.current = onProcessed;
  });
  useEffect(() => {
    const id = setTimeout(() => latest.current(), PROCESSING_MS);
    return () => clearTimeout(id);
  }, []);

  const transaction = receipt && "kind" in receipt ? receipt : null;
  const phase: Phase = !receipt
    ? "processing"
    : transaction?.status === "failed" ? "failed" : transaction?.status === "pending" ? "pending" : "success";
  const failed = phase === "failed";
  const first = contact.name.split(" ")[0];

  useEffect(() => {
    if (phase !== "processing") haptic(failed ? [30, 60, 30] : [10, 40, 24]);
  }, [phase, failed]);

  const headline = {
    processing: paying ? "Sending demo payment" : "Sending demo request",
    success: paying ? `${first} has it` : `Asked ${first}`,
    pending: "On its way",
    failed: "Payment didn’t go through",
  }[phase];
  const note = transaction?.note ?? (receipt && "reason" in receipt ? receipt.reason : "");

  return (
    <motion.section
      className={cn(
        "absolute inset-0 z-10 flex flex-col pt-(--bar-top) transition-colors duration-500",
        failed ? "bg-background text-foreground" : "bg-brand text-on-brand",
      )}
      initial={{ clipPath: "circle(0% at 50% 88%)" }}
      animate={{ clipPath: "circle(150% at 50% 88%)" }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.5, 0, 0.2, 1] }}
    >
      <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col px-6 pb-[calc(var(--safe-bottom)+16px)]">
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto text-center">
          <motion.div layout="position" transition={{ type: "spring", stiffness: 260, damping: 30 }}>
            <StatusRing phase={phase} />
          </motion.div>
          <motion.div
            layout="position" transition={{ type: "spring", stiffness: 260, damping: 30 }}
            className="mt-7 w-full" role="status" aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={phase} data-testid="outcome"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
                className={cn("font-semibold", phase === "processing" ? "text-[18px]" : "text-[22px] tracking-tight")}
              >
                {headline}
              </motion.p>
            </AnimatePresence>
          </motion.div>

          {receipt ? (
            <div className="mt-1 w-full">
              <motion.p {...rise(0)} className="figure text-[clamp(44px,17vw,68px)] leading-[1.1]">
                {formatMoney(amount)}
              </motion.p>
              <motion.div {...rise(1)} className="mt-3 inline-flex items-center gap-2.5">
                <PersonAvatar name={contact.name} color={contact.color} className="size-8" />
                <span className="text-[17px] font-semibold">{contact.name}</span>
              </motion.div>
              <dl className="mt-6 w-full border-t border-current/15 pt-3 text-left">
                {note ? <Line label={paying ? "Note" : "Reason"} i={2}>{note}</Line> : null}
                {failed ? <Line label="Taken from balance" i={3}>$0.00</Line> : null}
                <Line label="Date" i={3}>{fullDate(receipt.createdAt)}</Line>
                {transaction ? (
                  <Line label="Demo reference" i={4}>
                    <span data-testid="reference">{transaction.reference}</span>
                  </Line>
                ) : null}
                <Line label="Type" i={5}>{paying ? "Simulated payment" : "Simulated request"}</Line>
              </dl>
            </div>
          ) : null}
        </div>

        <div className="h-[124px] shrink-0 pt-2">
          {receipt ? (
            <motion.div {...rise(6)} className="grid gap-1">
              <Button
                size="xl" onClick={() => onFinish(false)}
                className={failed ? "" : "bg-on-brand text-white hover:bg-on-brand/90"}
              >
                Done
              </Button>
              {paying ? (
                <Button size="xl" variant="ghost" onClick={() => onFinish(true)} className="h-12 hover:bg-current/8 hover:text-current dark:hover:bg-current/8">
                  View details
                </Button>
              ) : null}
            </motion.div>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
}
