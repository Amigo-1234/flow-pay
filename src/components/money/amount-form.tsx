"use client";

import { useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { LoaderCircle } from "lucide-react";
import { Keypad, useKeyboardKeys } from "@/components/app/keypad";
import { RollingAmount } from "@/components/app/rolling-amount";
import { Button } from "@/components/ui/button";
import { haptic } from "@/hooks/use-haptics";
import { applyKey, centsToRaw, formatMoney, formatShort, parseCents, type KeypadKey } from "@/lib/money";

/** Amount entry used in sheets: figure, quick picks, keypad and one action. */
export function AmountForm({
  quick, max, maxLabel, submit, onSubmit, allowZero = false, initial = 0,
}: {
  quick: number[];
  max?: number;
  maxLabel?: string;
  submit: (amount: string) => string;
  onSubmit: (cents: number) => void;
  allowZero?: boolean;
  initial?: number;
}) {
  const [raw, setRaw] = useState(centsToRaw(initial));
  const [busy, setBusy] = useState(false);
  const current = useRef(raw);
  const sent = useRef(false);
  const shake = useAnimationControls();
  const amount = parseCents(raw);
  const over = max !== undefined && amount > max;
  const blocked = over || (amount === 0 && !allowZero);

  const change = (next: string) => {
    current.current = next;
    setRaw(next);
  };
  const onKey = (key: KeypadKey) => {
    const next = applyKey(current.current, key);
    if (next !== null) return change(next);
    haptic([12, 40, 12]);
    void shake.start({ x: [0, -8, 7, -4, 0], transition: { duration: 0.3 } });
  };
  const confirm = () => {
    if (blocked || sent.current) return;
    sent.current = true;
    setBusy(true);
    setTimeout(() => onSubmit(amount), 650);
  };
  useKeyboardKeys(!busy, { onKey, onEnter: confirm });

  return (
    <div>
      <motion.div animate={shake} className="mt-3">
        <RollingAmount raw={raw} maxSize={68} />
      </motion.div>
      <p role="status" className={`h-6 text-center text-[15px] ${over ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
        {over ? `The most you can move is ${formatMoney(max)}` : maxLabel}
      </p>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {quick.map((q) => (
          <Button key={q} size="md" variant="secondary" className="px-0 text-[15px]" onClick={() => change(centsToRaw(q))}>
            {formatShort(q)}
          </Button>
        ))}
      </div>
      <Keypad onKey={onKey} onClear={() => change("0")} disabled={busy} className="mt-2" keyClassName="h-[clamp(46px,7.4dvh,62px)] text-[25px]" />
      <Button size="xl" className="mt-3 w-full" disabled={blocked || busy} onClick={confirm}>
        {busy ? <LoaderCircle className="size-6 animate-spin" aria-label="Working" /> : submit(formatMoney(amount))}
      </Button>
    </div>
  );
}
