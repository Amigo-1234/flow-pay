"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Segmented<T extends string>({
  options, value, onChange, label, className,
}: {
  options: { value: T; label: string; badge?: number }[];
  value: T; onChange: (v: T) => void; label: string; className?: string;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid auto-cols-fr grid-flow-col rounded-full bg-muted p-1", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value} type="button" role="radio" aria-checked={active} onClick={() => onChange(o.value)}
            className={cn(
              "relative h-10 rounded-full px-2 text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "text-background" : "text-muted-foreground",
            )}
          >
            {active ? (
              <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", stiffness: 480, damping: 38 }} />
            ) : null}
            <span className="relative">
              {o.label}{o.badge ? <span className="ml-1.5 tabular-nums opacity-70">{o.badge}</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
