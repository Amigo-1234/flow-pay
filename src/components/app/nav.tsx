"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ChartPie, Compass, House, ReceiptText, UserRound, type LucideIcon } from "lucide-react";
import { haptic } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";
import { Wordmark } from "./logo";

export const tabs: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/portfolio", label: "Portfolio", icon: ChartPie },
  { href: "/activity", label: "Activity", icon: ReceiptText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

const glide = { type: "spring", stiffness: 480, damping: 36 } as const;

export function BottomNav() {
  const pathname = usePathname();
  // Deeper screens have their own back button and actions.
  if (!tabs.some((t) => t.href === pathname)) return null;
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 h-(--nav-height) border-t bg-card/94 pb-(--safe-bottom) backdrop-blur-xl lg:hidden">
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5 px-1">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href} aria-current={active ? "page" : undefined} onClick={() => haptic(6)}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {active ? <motion.span layoutId="tab" transition={glide} className="absolute top-0 h-[3px] w-9 rounded-b-full bg-brand" /> : null}
                <motion.span whileTap={{ scale: 0.84 }} animate={{ y: active ? -1 : 0 }} transition={glide}>
                  <Icon className="size-[22px]" strokeWidth={active ? 2.4 : 1.9} />
                </motion.span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SideNav() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-card px-4 py-8 lg:flex">
      <Link href="/" className="px-3 text-xl text-primary outline-none focus-visible:underline"><Wordmark /></Link>
      <nav aria-label="Main" className="mt-10 grid gap-1">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href} href={href} aria-current={active ? "page" : undefined}
              className={cn(
                "press relative flex h-12 items-center gap-3 rounded-xl px-4 text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? <motion.span layoutId="side" transition={glide} className="absolute inset-0 rounded-xl bg-muted" /> : null}
              <Icon className="relative size-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className="relative">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
