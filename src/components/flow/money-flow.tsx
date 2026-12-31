"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { toast } from "sonner";
import { useBank } from "@/store/bank";
import { useUi, type Flow } from "@/store/ui";
import type { MoneyRequest, Transaction } from "@/lib/types";
import { RecipientStep } from "./recipient-step";
import { DetailsStep } from "./details-step";
import { ReviewStep } from "./review-step";
import { PinPad } from "./pin-pad";
import { OutcomeStage } from "./outcome-stage";

type Step = "recipient" | "details" | "review" | "pin" | "stage";
const order: Step[] = ["recipient", "details", "review", "pin", "stage"];

const slide = {
  enter: (d: number) => ({ x: d > 0 ? "100%" : "-28%", opacity: d > 0 ? 1 : 0.4 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: d > 0 ? "-28%" : "100%", opacity: d > 0 ? 0.4 : 1 }),
};

export function MoneyFlow({ flow }: { flow: Flow }) {
  const setUi = useUi((s) => s.set);
  const requirePin = useBank((s) => s.settings.requirePin);
  const pin = useBank((s) => s.pin);
  const [[step, direction], setStep] = useState<[Step, number]>([flow.contactId ? "details" : "recipient", 1]);
  const [contactId, setContactId] = useState(flow.contactId ?? null);
  const [note, setNote] = useState(flow.note ?? "");
  // One key per flow: however many times confirm fires, the store posts once.
  const [key] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState<Transaction | MoneyRequest | null>(null);
  const contact = useBank((s) => s.contacts.find((c) => c.id === contactId));
  const paying = flow.mode === "pay";

  const go = (next: Step) => setStep(([current]) => [next, order.indexOf(next) - order.indexOf(current)]);
  const close = () => setUi({ flow: null });
  const back = () => {
    if (step === "recipient" || (step === "details" && flow.contactId)) return close();
    if (step === "details") return go("recipient");
    if (step === "review") return go("details");
    if (step === "pin") return go("review");
  };

  const submit = () => {
    if (!contactId) return;
    const result = paying
      ? useBank.getState().sendPayment({ key, contactId, amount: flow.amount, note })
      : useBank.getState().createRequest({ key, contactId, amount: flow.amount, reason: note });
    if (result.ok) {
      setReceipt(result.value);
      setUi({ raw: "0", payTo: null });
    } else {
      toast.error(result.error);
      go("review");
    }
  };

  const finish = (details: boolean) => {
    const shown = receipt;
    close();
    if (details && shown && "kind" in shown) setUi({ transactionId: shown.id });
  };

  const titles: Record<Step, string> = {
    recipient: paying ? "Pay who?" : "Request from who?",
    details: paying ? "Payment details" : "Request details",
    review: "Review",
    pin: "",
    stage: "",
  };

  let body: ReactNode = null;
  if (step === "recipient") {
    body = (
      <RecipientStep
        amount={flow.amount}
        paying={paying}
        onPick={(id) => { setContactId(id); go("details"); }}
      />
    );
  } else if (step === "details" && contact) {
    body = (
      <DetailsStep
        contact={contact} amount={flow.amount} paying={paying} note={note} onNote={setNote}
        onContinue={() => go(paying ? "review" : "stage")}
      />
    );
  } else if (step === "review" && contact) {
    body = (
      <ReviewStep
        contact={contact} amount={flow.amount} note={note}
        onConfirm={() => go(requirePin ? "pin" : "stage")}
      />
    );
  } else if (step === "pin") {
    body = (
      <PinPad
        title="Enter your demo PIN"
        subtitle="Never use a PIN from a real bank card."
        verify={(value) => value === pin}
        onDone={() => go("stage")}
        onCancel={() => go("review")}
      />
    );
  }

  return (
    <div className="relative h-full overflow-hidden">
      <AnimatePresence initial={false} custom={direction}>
        {step !== "stage" ? (
          <motion.section
            key={step}
            custom={direction}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 400, damping: 42 }}
            className="absolute inset-0 flex flex-col bg-background pt-(--bar-top)"
          >
            {step !== "pin" ? (
              <header className="mx-auto grid w-full max-w-xl grid-cols-[44px_1fr_44px] items-center px-3 py-1">
                <button
                  type="button" onClick={back}
                  aria-label={step === "recipient" ? "Close" : "Back"}
                  className="press grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {step === "recipient" ? <X className="size-6" /> : <ArrowLeft className="size-6" />}
                </button>
                <h2 className="text-center text-[17px] font-bold">{titles[step]}</h2>
              </header>
            ) : null}
            {body}
          </motion.section>
        ) : contact ? (
          <OutcomeStage
            key="stage" paying={paying} contact={contact} amount={flow.amount}
            receipt={receipt} onProcessed={submit} onFinish={finish}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
