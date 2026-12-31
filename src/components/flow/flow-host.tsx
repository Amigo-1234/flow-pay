"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useUi, type Flow } from "@/store/ui";
import { CashFlow } from "./cash-flow";
import { OrderFlow } from "./order-flow";

const names = { deposit: "Deposit", withdraw: "Withdraw", transfer: "Transfer", buy: "Buy", sell: "Sell" };
const nameOf = (f: Flow) => names[f.type === "order" ? f.side : f.type];

export function FlowHost() {
  const flow = useUi((s) => s.flow);
  return (
    <AnimatePresence>
      {flow ? (
        <motion.div
          key="flow" role="dialog" aria-modal="true" aria-label={nameOf(flow)}
          className="fixed inset-x-0 top-0 z-50 h-[var(--vvh,100dvh)] overflow-hidden bg-background"
          initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 380, damping: 40 }}
        >
          {flow.type === "order" ? <OrderFlow flow={flow} /> : <CashFlow type={flow.type} />}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
