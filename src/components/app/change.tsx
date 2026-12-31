import { formatSignedPercent } from "@/lib/money";
import { cn } from "@/lib/utils";

/** Signed percentage. The sign carries the meaning; colour supports it. */
export function Change({ ratio, className }: { ratio: number; className?: string }) {
  const n = Math.round(ratio * 10_000);
  return (
    <span className={cn("font-semibold tabular-nums", n > 0 ? "text-gain" : n < 0 ? "text-loss" : "text-muted-foreground", className)}>
      {formatSignedPercent(ratio)}
    </span>
  );
}
