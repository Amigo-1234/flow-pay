import { Nfc, Snowflake } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/app/logo";
import type { CardTheme } from "@/lib/types";
import { cn } from "@/lib/utils";

export const cardThemes: Record<CardTheme, { label: string; face: string; ink: string; emboss: string }> = {
  midnight: { label: "Midnight Black", face: "#0c0d0c", ink: "#ffffff", emboss: "#1b1d1b" },
  emerald: { label: "Emerald Green", face: "#00573a", ink: "#ffffff", emboss: "#006a47" },
  pearl: { label: "Pearl White", face: "#efeeea", ink: "#141414", emboss: "#e1e0da" },
  purple: { label: "Royal Purple", face: "#3e1a8c", ink: "#ffffff", emboss: "#4c25a3" },
};

function Chip() {
  return (
    <svg viewBox="0 0 48 36" className="h-auto w-[12%]" aria-hidden>
      <rect width="48" height="36" rx="7" fill="#d9c28a" />
      <path d="M0 12h15v12H0M48 12H33v12h15M15 0v36M33 0v36M15 18h18" fill="none" stroke="#8f7a45" strokeWidth="1.4" />
    </svg>
  );
}

const shell = "@container relative aspect-[1.586] w-full overflow-hidden rounded-[22px] transition-colors duration-500";

export function CardFace({
  theme, name, frozen, className,
}: { theme: CardTheme; name: string; frozen?: boolean; className?: string }) {
  const t = cardThemes[theme];
  return (
    <div className={cn(shell, className)} style={{ backgroundColor: t.face, color: t.ink }}>
      <span className="absolute -right-[14%] -bottom-[34%] w-[74%] transition-colors duration-500" style={{ color: t.emboss }} aria-hidden>
        <LogoMark className="size-full" />
      </span>
      <div className="relative flex h-full flex-col justify-between p-[6cqw]">
        <div className="flex items-start justify-between">
          <Wordmark className="text-[6.2cqw]" />
          <Nfc className="size-[7cqw] opacity-80" aria-hidden />
        </div>
        <Chip />
        <div>
          <p className="text-[5.2cqw] font-medium tracking-[0.12em] tabular-nums">•••• •••• •••• 2026</p>
          <div className="mt-[2cqw] flex items-end justify-between gap-4 text-[3.9cqw]">
            <span className="truncate font-medium">{name}</span>
            <span className="shrink-0 font-semibold">Demo debit</span>
          </div>
        </div>
      </div>
      <div
        aria-hidden={!frozen}
        className={cn(
          "absolute inset-0 grid place-items-center bg-[#dfeaf0]/80 text-[#14303d] backdrop-blur-[3px] transition-opacity duration-500",
          frozen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <span className="flex items-center gap-2 text-[17px] font-bold"><Snowflake className="size-5" /> Frozen</span>
      </div>
    </div>
  );
}

export function CardBack({ theme, name }: { theme: CardTheme; name: string }) {
  const t = cardThemes[theme];
  return (
    <div className={shell} style={{ backgroundColor: t.face, color: t.ink }}>
      <div className="mt-[7cqw] h-[13cqw] bg-black/85" />
      <div className="grid gap-[2.6cqw] px-[6cqw] pt-[4.5cqw]">
        <p className="text-[5.4cqw] font-medium tracking-[0.08em] tabular-nums">0000 0000 0000 2026</p>
        <div className="flex gap-[8cqw] text-[3.9cqw]">
          <span><span className="opacity-70">Expires </span>00/00</span>
          <span><span className="opacity-70">CVV </span>000</span>
        </div>
        <p className="truncate text-[3.9cqw] font-medium">{name}</p>
        <p className="text-[3.3cqw] opacity-75">Fictional card. It cannot be used to buy anything.</p>
      </div>
    </div>
  );
}
