import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DetailRow({ label, children, strong }: { label: string; children: ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-2.5 text-[16px]">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className={cn("min-w-0 text-right font-medium break-words", strong && "font-bold")}>{children}</dd>
    </div>
  );
}
