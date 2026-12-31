"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { canGoBack } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function ScreenTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex min-h-14 items-center justify-between gap-4 py-1.5">
      <h1 className="text-[30px] leading-10 font-bold tracking-[-0.03em]">{children}</h1>
      {action}
    </header>
  );
}

export function SectionTitle({ children, id, action }: { children: ReactNode; id?: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-9 items-center justify-between gap-4">
      <h2 id={id} className="text-[20px] font-bold tracking-[-0.02em]">{children}</h2>
      {action}
    </div>
  );
}

export function BackButton({ fallback, className }: { fallback: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button" aria-label="Back" onClick={() => (canGoBack() ? router.back() : router.push(fallback))}
      className={cn("press -ml-2.5 grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      <ArrowLeft className="size-6" />
    </button>
  );
}

/** Pushed screen with a back button. */
export function SubScreen({ title, back, children, wide }: { title: string; back: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("mx-auto max-w-xl px-5", wide && "lg:max-w-3xl")}>
      <BackButton fallback={back} />
      <h1 className="mt-1 text-[30px] leading-10 font-bold tracking-[-0.03em]">{title}</h1>
      {children}
    </div>
  );
}
