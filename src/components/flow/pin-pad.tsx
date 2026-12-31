"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";
import { Keypad, useKeyboardKeys } from "@/components/app/keypad";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { haptic } from "@/hooks/use-haptics";
import type { KeypadKey } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";

/** Four-digit demo PIN entry. Used to authorise payments and to change the PIN. */
export function PinPad({
  title, subtitle, verify, onDone, onCancel, errorText = "That PIN is not right. Try again.", showHint = true,
}: {
  title: string; subtitle?: string;
  verify: (pin: string) => boolean;
  onDone: (pin: string) => void;
  onCancel?: () => void;
  errorText?: string;
  showHint?: boolean;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const locked = useRef(false);
  const entered = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const shake = useAnimationControls();
  const isDefault = useBank((s) => s.pin === brand.defaultPin);
  useEffect(() => () => clearTimeout(timer.current), []);

  const update = (next: string) => {
    entered.current = next;
    setValue(next);
  };

  const onKey = (key: KeypadKey) => {
    if (locked.current || key === ".") return;
    if (key === "back") return update(entered.current.slice(0, -1));
    const next = entered.current + key;
    setError(false);
    update(next);
    if (next.length < 4) return;
    locked.current = true;
    // Let the last dot fill before reacting.
    timer.current = setTimeout(() => {
      if (verify(next)) {
        haptic(14);
        onDone(next);
        return;
      }
      haptic([20, 50, 20]);
      setError(true);
      void shake.start({ x: [0, -14, 12, -9, 6, 0], transition: { duration: 0.42 } });
      timer.current = setTimeout(() => {
        update("");
        locked.current = false;
      }, 420);
    }, 170);
  };

  useKeyboardKeys(true, { onKey, onEscape: onCancel });

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col px-5 pb-[calc(var(--safe-bottom)+16px)]">
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <h2 className="text-[24px] font-bold tracking-tight">{title}</h2>
        {subtitle ? <p className="mt-1.5 text-[15px] text-muted-foreground">{subtitle}</p> : null}
        <motion.div animate={shake} className="mt-9 flex gap-5" role="status" aria-label={`${value.length} of 4 digits entered`}>
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className={cn(
                "size-[18px] rounded-full border-2 transition-colors duration-150",
                error ? "border-destructive bg-destructive" : i < value.length ? "border-foreground bg-foreground" : "border-input",
              )}
              animate={{ scale: i < value.length ? [1, 1.35, 1] : 1 }}
              transition={{ duration: 0.22 }}
            />
          ))}
        </motion.div>
        <p role="alert" className="mt-5 h-6 text-[15px] font-semibold text-destructive">{error ? errorText : ""}</p>
        {showHint && isDefault ? (
          <p className="text-[14px] text-muted-foreground">The demo PIN is {brand.defaultPin}</p>
        ) : null}
      </div>
      <Keypad onKey={onKey} decimal={false} keyClassName="h-[clamp(52px,9dvh,76px)]" />
      {onCancel ? <Button size="xl" variant="ghost" className="mt-2" onClick={onCancel}>Cancel</Button> : null}
    </div>
  );
}
