import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-6", className)}>
      {brand.logoPaths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-bold tracking-tight", className)}>
      <LogoMark className="size-[1.25em]" />
      {brand.name}
    </span>
  );
}
