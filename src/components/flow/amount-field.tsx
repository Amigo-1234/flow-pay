"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { cleanAmount, groupDigits } from "@/lib/money";
import { haptic } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";

/** Large typed amount. Adds separators as you type and shrinks to stay on one line. */
export function AmountField({
  raw, onChange, prefix, suffix, decimals, label, error, helper, onEnter,
}: {
  raw: string; onChange: (raw: string) => void; prefix?: string; suffix?: string; decimals: number;
  label: string; error?: string; helper?: string; onEnter: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  /** Digits to the right of the caret, so separators never move it. */
  const tail = useRef<number | null>(null);
  const text = groupDigits(raw);
  const length = (text || "0").length + (prefix?.length ?? 0) + (suffix ? suffix.length * 0.5 + 1 : 0);
  const size = Math.max(26, Math.min(60, 500 / length));

  // Wait for the step to slide in, or focusing would scroll it into view early.
  useEffect(() => {
    const id = setTimeout(() => ref.current?.focus({ preventScroll: true }), 380);
    return () => clearTimeout(id);
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || tail.current === null || document.activeElement !== el) return;
    let position = el.value.length;
    for (let seen = 0; position > 0 && seen < tail.current; position--) if (el.value[position - 1] !== ",") seen++;
    el.setSelectionRange(position, position);
    tail.current = null;
  }, [text]);

  return (
    <div>
      <label className="flex cursor-text items-baseline justify-center gap-0.5" style={{ fontSize: size }}>
        <span className="sr-only">{label}</span>
        {prefix ? <span className={cn("figure", !raw && "text-muted-foreground/60")} aria-hidden>{prefix}</span> : null}
        <input
          ref={ref} value={text} inputMode="decimal" autoComplete="off" placeholder="0" enterKeyHint="next"
          aria-invalid={Boolean(error)} aria-describedby="amount-message"
          style={{ width: `${Math.max(1, (text || "0").replace(/[.,]/g, "").length) * 0.605 + (text.match(/[.,]/g)?.length ?? 0) * 0.28 + 0.06}em` }}
          className="figure h-[1.25em] min-w-0 bg-transparent p-0 outline-none placeholder:text-muted-foreground/60"
          onChange={(e) => {
            const next = cleanAmount(e.target.value, decimals);
            if (next === null) return haptic([12, 40, 12]);
            const caret = e.target.selectionStart ?? e.target.value.length;
            tail.current = e.target.value.slice(caret).replace(/,/g, "").length;
            onChange(next);
          }}
          onKeyDown={(e) => e.key === "Enter" && onEnter()}
        />
        {suffix ? <span className="ml-1 text-[0.42em] font-semibold text-muted-foreground" aria-hidden>{suffix}</span> : null}
      </label>
      <p id="amount-message" role="status" className={cn("mt-1 min-h-6 text-center text-[15px]", error ? "font-semibold text-loss" : "text-muted-foreground")}>
        {error ?? helper}
      </p>
    </div>
  );
}

export function QuickPicks({ options }: { options: { label: string; onPick: () => void }[] }) {
  return (
    <div className="mt-4 grid grid-cols-4 gap-2">
      {options.map((o) => (
        <button
          key={o.label} type="button" onClick={() => { haptic(6); o.onPick(); }}
          className="press h-11 rounded-full border bg-card text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
