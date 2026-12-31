"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { HandCoins, X } from "lucide-react";
import { Keypad, useKeyboardKeys } from "@/components/app/keypad";
import { PersonAvatar } from "@/components/app/person-avatar";
import { RollingAmount } from "@/components/app/rolling-amount";
import { Sheet } from "@/components/app/sheet";
import { Button } from "@/components/ui/button";
import { haptic } from "@/hooks/use-haptics";
import { applyKey, formatMoney, parseCents, type KeypadKey } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";

export function PayScreen() {
  const { raw, payTo, flow, walletSheet, transactionId, set } = useUi();
  const profile = useBank((s) => s.profile);
  const balance = useBank((s) => s.balance);
  const hidden = useBank((s) => s.balanceHidden);
  const contact = useBank((s) => s.contacts.find((c) => c.id === payTo));
  const pending = useBank((s) => s.requests.filter((r) => r.status === "pending").length);
  const [shortfall, setShortfall] = useState(false);
  const shake = useAnimationControls();

  const amount = parseCents(raw);
  const over = amount > balance;

  const reject = () => {
    haptic([12, 40, 12]);
    void shake.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.36 } });
  };

  const onKey = (key: KeypadKey) => {
    const next = applyKey(useUi.getState().raw, key);
    if (next === null) reject();
    else set({ raw: next });
  };

  const start = (mode: "pay" | "request") => {
    if (amount === 0) return reject();
    if (mode === "pay" && over) {
      reject();
      setShortfall(true);
      return;
    }
    haptic(12);
    set({ flow: { mode, amount, contactId: contact?.id } });
  };

  useKeyboardKeys(!flow && !walletSheet && !transactionId && !shortfall, {
    onKey,
    onEnter: () => start("pay"),
    onEscape: () => set({ raw: "0" }),
  });

  return (
    <section
      aria-label="Payment"
      className="flex h-dvh flex-col bg-brand pt-(--bar-top) pb-(--nav-height) text-on-brand lg:pb-10"
    >
      <h1 className="sr-only">Payment</h1>
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-5 py-1.5">
        <Link href="/profile" aria-label="Profile and settings" className="press rounded-full outline-none focus-visible:ring-2 focus-visible:ring-on-brand">
          <PersonAvatar name={profile.name} image={profile.avatar} className="size-10" />
        </Link>
        <Link
          href="/activity"
          onClick={() => set({ activityView: "requests" })}
          aria-label={`Money requests, ${pending} pending`}
          className="press relative grid size-10 place-items-center rounded-full bg-on-brand/10 outline-none focus-visible:ring-2 focus-visible:ring-on-brand"
        >
          <HandCoins className="size-5" strokeWidth={2.2} />
          {pending > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-on-brand px-1 text-[11px] font-bold text-brand">
              {pending}
            </span>
          ) : null}
        </Link>
      </header>

      <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col items-center justify-center px-6">
        <motion.div animate={shake} className="w-full">
          <RollingAmount raw={raw} maxSize={112} />
        </motion.div>
        <div className="mt-2 flex h-10 items-center">
          <AnimatePresence mode="wait" initial={false}>
            {contact && !over ? (
              <motion.div
                key="to"
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="flex items-center gap-2 rounded-full bg-on-brand/10 py-1 pr-1 pl-1 text-[15px] font-semibold"
              >
                <PersonAvatar name={contact.name} color={contact.color} className="size-7" />
                {contact.name}
                <button
                  type="button" aria-label={`Remove ${contact.name}`} onClick={() => set({ payTo: null })}
                  className="grid size-8 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-on-brand"
                >
                  <X className="size-4" strokeWidth={2.5} />
                </button>
              </motion.div>
            ) : (
              <motion.p
                key={over ? "over" : "balance"}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className={cn("text-[15px] font-medium", over ? "font-semibold" : "text-on-brand/75")}
              >
                {over
                  ? hidden ? "More than your balance" : `${formatMoney(amount - balance)} over your balance`
                  : hidden ? "Balance hidden" : `${formatMoney(balance)} available`}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md px-5">
        <Keypad
          onKey={onKey}
          onClear={() => set({ raw: "0" })}
          keyClassName="h-[clamp(52px,9.2dvh,80px)] text-[30px]"
        />
        <div className="mt-3 grid grid-cols-2 gap-3 pb-4">
          {(["request", "pay"] as const).map((mode) => (
            <Button
              key={mode}
              size="xl"
              disabled={amount === 0}
              onClick={() => start(mode)}
              className={cn(
                "text-[18px] focus-visible:ring-on-brand/60",
                mode === "pay"
                  ? "bg-on-brand text-white hover:bg-on-brand/90"
                  : "bg-on-brand/12 text-on-brand hover:bg-on-brand/18",
              )}
            >
              {mode === "pay" ? "Pay" : "Request"}
            </Button>
          ))}
        </div>
      </div>

      <Sheet
        open={shortfall}
        onClose={() => setShortfall(false)}
        title="Not enough virtual funds"
        description={`You have ${formatMoney(balance)}. This payment is ${formatMoney(amount)}.`}
      >
        <div className="mt-6 grid gap-2.5">
          <Button size="xl" onClick={() => { setShortfall(false); set({ walletSheet: "add" }); }}>
            Add money
          </Button>
          <Button size="xl" variant="secondary" onClick={() => { setShortfall(false); start("request"); }}>
            Request it instead
          </Button>
          <Button size="xl" variant="ghost" onClick={() => setShortfall(false)}>Change amount</Button>
        </div>
      </Sheet>
    </section>
  );
}
