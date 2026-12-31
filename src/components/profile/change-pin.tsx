"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { PinPad } from "@/components/flow/pin-pad";
import { useBank } from "@/store/bank";

type Step = "current" | "new" | "repeat";

export function ChangePin() {
  const router = useRouter();
  const { pin, setPin, notify } = useBank();
  const [step, setStep] = useState<Step>("current");
  const [next, setNext] = useState("");
  const leave = () => router.push("/profile");

  const steps: Record<Step, React.ReactNode> = {
    current: (
      <PinPad title="Current demo PIN" verify={(v) => v === pin} onDone={() => setStep("new")} onCancel={leave} />
    ),
    new: (
      <PinPad
        title="Choose a new demo PIN" subtitle="Make one up. Do not reuse a real PIN." showHint={false}
        verify={(v) => v !== pin} errorText="That is your current PIN. Pick another."
        onDone={(v) => { setNext(v); setStep("repeat"); }} onCancel={leave}
      />
    ),
    repeat: (
      <PinPad
        title="Enter it once more" showHint={false} verify={(v) => v === next} errorText="Those PINs do not match. Try again."
        onDone={(v) => {
          setPin(v);
          notify({ topic: "account", title: "Demo PIN changed", body: "Use your new PIN for the next payment." });
          toast.success("Demo PIN changed");
          leave();
        }}
        onCancel={leave}
      />
    ),
  };

  return (
    <div className="-mb-[calc(var(--nav-height)+24px)] flex h-[calc(100dvh-var(--bar-top))] flex-col lg:-mb-16 overflow-hidden">
      <h1 className="sr-only">Change demo PIN</h1>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} className="flex min-h-0 flex-1 flex-col" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -40, opacity: 0 }} transition={{ duration: 0.18 }}>
          {steps[step]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
