"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useBank } from "@/store/bank";
import { PersonAvatar } from "./person-avatar";

/** Title row for tab screens. */
export function ScreenTitle({ children }: { children: ReactNode }) {
  const profile = useBank((s) => s.profile);
  return (
    <header className="flex items-center justify-between py-1.5">
      <h1 className="text-[32px] leading-10 font-bold tracking-[-0.035em]">{children}</h1>
      <Link href="/profile" aria-label="Profile and settings" className="press rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <PersonAvatar name={profile.name} image={profile.avatar} color="#1d211e" className="size-10" />
      </Link>
    </header>
  );
}

/** Pushed screen with a back button. */
export function SubScreen({ title, back, children }: { title: string; back: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-xl px-5">
      <button
        type="button" aria-label="Back" onClick={() => router.push(back)}
        className="press -ml-3 grid size-11 place-items-center rounded-full outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-6" />
      </button>
      <h1 className="mt-2 text-[32px] leading-10 font-bold tracking-[-0.035em]">{title}</h1>
      {children}
    </div>
  );
}
