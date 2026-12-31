"use client";

import { useId, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const row = "flex min-h-15 w-full items-center gap-4 py-3 text-left outline-none";
const interactive = "-mx-3 w-[calc(100%+24px)] rounded-2xl px-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted active:bg-muted";

function Body({ icon: Icon, title, detail, danger }: { icon?: LucideIcon; title: ReactNode; detail?: ReactNode; danger?: boolean }) {
  return (
    <>
      {Icon ? <Icon className={cn("size-[22px] shrink-0", danger && "text-destructive")} strokeWidth={2} aria-hidden /> : null}
      <span className="min-w-0 flex-1">
        <span className={cn("block text-[16px] font-semibold", danger && "text-destructive")}>{title}</span>
        {detail ? <span className="block text-[14px] text-muted-foreground">{detail}</span> : null}
      </span>
    </>
  );
}

export function LinkRow({ href, value, ...body }: { href: string; value?: string; icon?: LucideIcon; title: string; detail?: string }) {
  return (
    <Link href={href} className={cn(row, interactive)}>
      <Body {...body} />
      {value ? <span className="text-[15px] text-muted-foreground">{value}</span> : null}
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}

export function ActionRow({
  onClick, value, danger, ...body
}: { onClick: () => void; value?: ReactNode; danger?: boolean; icon?: LucideIcon; title: string; detail?: string }) {
  return (
    <button type="button" onClick={onClick} className={cn(row, interactive)}>
      <Body {...body} danger={danger} />
      {value ? <span className="text-[15px] font-medium text-muted-foreground">{value}</span> : null}
      {danger ? null : <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />}
    </button>
  );
}

export function SwitchRow({
  checked, onChange, title, ...body
}: { checked: boolean; onChange: (v: boolean) => void; icon?: LucideIcon; title: string; detail?: string }) {
  const id = useId();
  return (
    <div className={row}>
      <Body {...body} title={<label htmlFor={id}>{title}</label>} />
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
