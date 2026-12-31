import { mustAsset } from "@/lib/market/assets";
import { logoMarks } from "@/lib/market/logos";
import { cn } from "@/lib/utils";

export function AssetLogo({ assetId, className }: { assetId: string; className?: string }) {
  const a = mustAsset(assetId);
  return (
    <span
      aria-hidden
      className={cn("@container grid size-11 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-foreground/6 ring-inset", className)}
      style={{ backgroundColor: a.color, color: a.ink ?? "#ffffff" }}
    >
      {a.logo === "microsoft" ? (
        <svg viewBox="0 0 21 21" className="size-[44cqw]">
          <path fill="#F25022" d="M0 0h10v10H0z" /><path fill="#7FBA00" d="M11 0h10v10H11z" />
          <path fill="#00A4EF" d="M0 11h10v10H0z" /><path fill="#FFB900" d="M11 11h10v10H11z" />
        </svg>
      ) : a.logo ? (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-[54cqw]"><path d={logoMarks[a.logo]} /></svg>
      ) : (
        <span className="leading-none font-bold tracking-tight" style={{ fontSize: a.mono!.length > 2 ? "30cqw" : a.mono!.length > 1 ? "38cqw" : "46cqw" }}>{a.mono}</span>
      )}
    </span>
  );
}
