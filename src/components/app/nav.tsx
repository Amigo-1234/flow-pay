"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Clock3, Compass, CreditCard, DollarSign, Landmark, Settings2, type LucideIcon } from "lucide-react";
import { haptic } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";
import { Wordmark } from "./logo";

export const tabs: { href: string; label: string; icon: LucideIcon; primary?: boolean }[] = [
  { href: "/", label: "Money", icon: Landmark },
  { href: "/card", label: "Card", icon: CreditCard },
  { href: "/pay", label: "Payment", icon: DollarSign, primary: true },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/activity", label: "Activity", icon: Clock3 },
];

const indicator = { type: "spring", stiffness: 480, damping: 36 } as const;

export function BottomNav({ brandTone }: { brandTone: boolean }) {
  const pathname = usePathname();
  // Settings and notifications are pushed screens with their own back button.
  if (!tabs.some((t) => t.href === pathname)) return null;
  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 h-(--nav-height) pb-(--safe-bottom) transition-colors duration-300 lg:hidden",
        brandTone ? "bg-brand text-on-brand" : "border-t bg-background/92 backdrop-blur-xl",
      )}
    >
      <ul className="mx-auto grid h-16 max-w-xl grid-cols-5 px-1">
        {tabs.map(({ href, label, icon: Icon, primary }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => haptic(6)}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-current",
                  brandTone ? "text-on-brand/65" : "text-muted-foreground",
                  active && (brandTone ? "text-on-brand" : "text-foreground"),
                )}
              >
                <motion.span
                  className="relative grid h-8 w-13 place-items-center"
                  whileTap={{ scale: 0.86 }}
                  transition={{ type: "spring", stiffness: 600, damping: 22 }}
                >
                  {active ? (
                    <motion.span
                      layoutId="tab-indicator"
                      transition={indicator}
                      className={cn("absolute inset-0 rounded-full", brandTone ? "bg-on-brand" : "bg-foreground/8")}
                    />
                  ) : primary ? (
                    <span className="absolute inset-0 rounded-full bg-brand" />
                  ) : null}
                  <Icon
                    className={cn(
                      "relative size-[22px]",
                      primary && "text-on-brand",
                      active && brandTone && "text-brand",
                    )}
                    strokeWidth={active || primary ? 2.5 : 2}
                  />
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

export function SideNav({ brandTone }: { brandTone: boolean }) {
  const pathname = usePathname();
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden w-64 flex-col px-4 py-8 transition-colors duration-300 lg:flex",
        brandTone ? "bg-brand text-on-brand" : "border-r bg-background",
      )}
    >
      <Link href="/" className="px-3 text-xl outline-none focus-visible:underline"><Wordmark /></Link>
      <nav aria-label="Main" className="mt-10 grid gap-1">
        {[...tabs, { href: "/profile", label: "Settings", icon: Settings2 }].map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "press relative flex h-12 items-center gap-3 rounded-full px-4 text-[15px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-current",
                !active && (brandTone ? "text-on-brand/70 hover:text-on-brand" : "text-muted-foreground hover:text-foreground"),
              )}
            >
              {active ? (
                <motion.span
                  layoutId="side-indicator"
                  transition={indicator}
                  className={cn("absolute inset-0 rounded-full", brandTone ? "bg-on-brand/10" : "bg-muted")}
                />
              ) : null}
              <Icon className="relative size-5" strokeWidth={active ? 2.5 : 2} />
              <span className="relative">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
