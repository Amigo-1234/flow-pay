"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Delete } from "lucide-react";
import type { KeypadKey } from "@/lib/money";
import { haptic } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";

const KEYS: KeypadKey[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

/**
 * Numeric keypad. Responds on pointer-down so quick two-thumb typing never drops
 * a digit; click is only used for keyboard and assistive-technology activation.
 */
export function Keypad({
  onKey, onClear, decimal = true, disabled, className, keyClassName,
}: {
  onKey: (key: KeypadKey) => void;
  onClear?: () => void;
  decimal?: boolean;
  disabled?: boolean;
  className?: string;
  keyClassName?: string;
}) {
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined);
  const release = () => clearTimeout(hold.current);
  useEffect(() => release, []);

  const press = (key: KeypadKey) => {
    haptic();
    onKey(key);
  };

  return (
    <div className={cn("grid grid-cols-3 select-none", className)} role="group" aria-label="Number keypad">
      {KEYS.map((key) =>
        key === "." && !decimal ? (
          <span key={key} />
        ) : (
          <motion.button
            key={key}
            type="button"
            disabled={disabled}
            aria-label={key === "back" ? "Delete" : key === "." ? "Decimal point" : key}
            whileTap="pressed"
            initial="rest"
            animate="rest"
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              press(key);
              if (key === "back" && onClear) hold.current = setTimeout(onClear, 480);
            }}
            onPointerUp={release}
            onPointerLeave={release}
            onPointerCancel={release}
            onClick={(e) => e.detail === 0 && press(key)}
            onContextMenu={(e) => e.preventDefault()}
            className={cn(
              "relative grid min-h-12 place-items-center rounded-full text-[28px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-current disabled:opacity-40",
              keyClassName,
            )}
          >
            <motion.span
              aria-hidden
              className="absolute aspect-square h-full max-h-20 rounded-full bg-current"
              variants={{ rest: { opacity: 0, scale: 0.7 }, pressed: { opacity: 0.1, scale: 1 } }}
              transition={{ duration: 0.14 }}
            />
            <motion.span
              className="relative"
              variants={{ rest: { scale: 1 }, pressed: { scale: 0.82 } }}
              transition={{ type: "spring", stiffness: 700, damping: 24 }}
            >
              {key === "back" ? <Delete className="size-7" strokeWidth={2} /> : key === "." ? <span className="block size-[7px] rounded-full bg-current" /> : key}
            </motion.span>
          </motion.button>
        ),
      )}
    </div>
  );
}

/** Routes physical keyboard input to a keypad, ignoring text fields. */
export function useKeyboardKeys(
  enabled: boolean,
  handlers: { onKey: (k: KeypadKey) => void; onEnter?: () => void; onEscape?: () => void },
) {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      if (/^[0-9.]$/.test(e.key)) latest.current.onKey(e.key as KeypadKey);
      else if (e.key === ",") latest.current.onKey(".");
      else if (e.key === "Backspace") latest.current.onKey("back");
      // Let Enter activate a focused button instead of also submitting.
      else if (e.key === "Enter" && !target.closest("button, a")) latest.current.onEnter?.();
      else if (e.key === "Escape") latest.current.onEscape?.();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
