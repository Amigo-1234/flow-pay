"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useUi } from "@/store/ui";
import { MoneyFlow } from "./money-flow";

export function FlowHost() {
  const flow = useUi((s) => s.flow);
  return (
    <AnimatePresence>
      {flow ? (
        <motion.div
          key="flow"
          role="dialog"
          aria-modal="true"
          aria-label={flow.mode === "pay" ? "Send money" : "Request money"}
          className="fixed inset-x-0 top-0 z-50 h-[var(--vvh,100dvh)] overflow-hidden bg-background"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 380, damping: 40 }}
        >
          <MoneyFlow flow={flow} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
