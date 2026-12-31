"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronRight, Eye, EyeOff } from "lucide-react";
import { CountingMoney } from "@/components/app/counting-money";
import { PersonAvatar } from "@/components/app/person-avatar";
import { TransactionRow } from "@/components/app/transaction-row";
import { CardFace } from "@/components/card/card-face";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { SavingsSheet } from "./savings-sheet";
import { Spending } from "./spending";

export function MoneyScreen() {
  const { profile, balance, balanceHidden, toggleBalance, transactions, savings, savingsGoal, card } = useBank();
  const unread = useBank((s) => s.notifications.filter((n) => !n.read).length);
  const setUi = useUi((s) => s.set);
  const [savingsOpen, setSavingsOpen] = useState(false);
  const progress = savingsGoal > 0 ? Math.min(1, savings / savingsGoal) : 0;
  const recent = transactions.slice(0, 5);

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-5xl lg:px-10">
      <header className="flex items-center justify-between py-1.5">
        <Link href="/profile" aria-label="Profile and settings" className="press flex items-center gap-2.5 rounded-full pr-3 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <PersonAvatar name={profile.name} image={profile.avatar} color="#1d211e" className="size-10" />
          <span className="text-[16px] font-semibold">${profile.username}</span>
        </Link>
        <Link
          href="/notifications" aria-label={`Notifications, ${unread} unread`}
          className="press relative grid size-11 place-items-center rounded-full bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Bell className="size-5" strokeWidth={2.2} />
          {unread > 0 ? <span className="absolute top-2.5 right-2.5 size-2.5 rounded-full border-2 border-muted bg-destructive" /> : null}
        </Link>
      </header>

      <h1 className="sr-only">Money</h1>
      <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <section aria-label="Balance" className="mt-6">
            <button
              type="button" onClick={toggleBalance} aria-pressed={balanceHidden}
              aria-label={balanceHidden ? "Show balance" : "Hide balance"}
              className="-ml-2 inline-flex h-10 items-center gap-2 rounded-full px-2 text-[16px] font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Available demo balance
              {balanceHidden ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
            <div className="figure h-[1.1em] text-[clamp(48px,15.5vw,68px)] leading-[1.1]" data-testid="balance">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={balanceHidden ? "hidden" : "shown"} className="block"
                  initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.16 }}
                >
                  {balanceHidden ? "$••••••" : <CountingMoney cents={balance} />}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <Button size="xl" onClick={() => setUi({ walletSheet: "add" })}>Add money</Button>
              <Button size="xl" variant="secondary" onClick={() => setUi({ walletSheet: "withdraw" })}>Withdraw</Button>
            </div>
          </section>

          {/* The card peeks out of the page like it is sitting in a wallet. */}
          <Link
            href="/card" aria-label="Open your virtual card"
            className="press mt-8 block h-[132px] overflow-hidden lg:h-[178px] border-b outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <CardFace theme={card.theme} name={profile.name} frozen={card.frozen} />
          </Link>

          <section aria-labelledby="savings">
            <button
              type="button" onClick={() => setSavingsOpen(true)}
              className="press block w-full border-b py-6 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex items-center justify-between">
                <span id="savings" className="text-[20px] font-bold tracking-tight">Savings</span>
                <span className="flex items-center gap-1 text-[18px] font-semibold tabular-nums">
                  {balanceHidden ? "••••" : <CountingMoney cents={savings} />}
                  <ChevronRight className="size-5 text-muted-foreground" />
                </span>
              </span>
              <span className="mt-3 block h-2 overflow-hidden rounded-full bg-muted">
                <motion.span
                  className="block h-full origin-left rounded-full bg-brand" initial={{ scaleX: 0 }}
                  animate={{ scaleX: progress }} transition={{ type: "spring", stiffness: 140, damping: 26 }}
                />
              </span>
              <span className="mt-2 block text-[14px] text-muted-foreground">
                {balanceHidden
                  ? `${Math.round(progress * 100)}% of your goal`
                  : progress >= 1 ? "Goal reached" : `${formatMoney(savingsGoal - savings)} to go`}
              </span>
            </button>
          </section>
        </div>

        <div className="lg:mt-6">
          <section aria-labelledby="recent" className="mt-7 lg:mt-0">
            <div className="flex items-center justify-between">
              <h2 id="recent" className="text-[20px] font-bold tracking-tight">Recent</h2>
              <Link href="/activity" className="-mr-3 rounded-full px-3 py-2 text-[15px] font-semibold text-brand-text outline-none focus-visible:ring-2 focus-visible:ring-ring">See all</Link>
            </div>
            <div className="mt-1">
              {recent.length ? (
                recent.map((t) => <TransactionRow key={t.id} t={t} showDate />)
              ) : (
                <p className="py-6 text-[15px] text-muted-foreground">Nothing yet. Add money or make a payment to get started.</p>
              )}
            </div>
          </section>
          <div className="mt-8 border-t pt-7"><Spending /></div>
        </div>
      </div>
      <SavingsSheet open={savingsOpen} onClose={() => setSavingsOpen(false)} />
    </div>
  );
}
