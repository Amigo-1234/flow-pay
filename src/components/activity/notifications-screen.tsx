"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, HandCoins, ShieldCheck, Wallet } from "lucide-react";
import { SubScreen } from "@/components/app/screen";
import { relative } from "@/lib/dates";
import type { AppNotification } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";

const icons = { payments: Wallet, requests: HandCoins, card: CreditCard, account: ShieldCheck };

export function NotificationsScreen() {
  const router = useRouter();
  const notifications = useBank((s) => s.notifications);
  const transactions = useBank((s) => s.transactions);
  const setUi = useUi((s) => s.set);
  // Remember what was new on arrival, since opening the screen marks all as read.
  const [fresh] = useState(() => new Set(notifications.filter((n) => !n.read).map((n) => n.id)));
  useEffect(() => useBank.getState().markAllRead(), []);

  const open = (n: AppNotification) => {
    if (n.transactionId && transactions.some((t) => t.id === n.transactionId)) return setUi({ transactionId: n.transactionId });
    if (n.topic === "requests") {
      setUi({ activityView: "requests" });
      return router.push("/activity");
    }
    router.push(n.topic === "card" ? "/card" : "/profile");
  };

  return (
    <SubScreen title="Notifications" back="/">
      <div className="mt-4">
        {notifications.length === 0 ? <p className="py-10 text-[16px] text-muted-foreground">You’re all caught up.</p> : null}
        {notifications.map((n) => {
          const Icon = icons[n.topic];
          return (
            <button
              key={n.id} type="button" onClick={() => open(n)}
              className="-mx-3 flex w-[calc(100%+24px)] items-start gap-3 rounded-2xl px-3 py-3 text-left outline-none hover:bg-muted/60 focus-visible:bg-muted active:bg-muted"
            >
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-full", fresh.has(n.id) ? "bg-brand text-on-brand" : "bg-muted")}>
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-snug font-semibold">{n.title}</span>
                <span className="block text-[14px] text-muted-foreground">{n.body}</span>
                <span className="mt-0.5 block text-[13px] text-muted-foreground">{relative(n.createdAt)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </SubScreen>
  );
}
