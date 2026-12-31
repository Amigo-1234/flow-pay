"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ConfirmSheet } from "@/components/app/confirm-sheet";
import { PersonAvatar } from "@/components/app/person-avatar";
import { Button } from "@/components/ui/button";
import { relative } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import type { MoneyRequest } from "@/lib/types";
import { useBank } from "@/store/bank";

const outcome = { accepted: "Paid", declined: "Declined", cancelled: "Cancelled", pending: "Pending" };

function Summary({ r }: { r: MoneyRequest }) {
  return (
    <div className="flex items-center gap-3">
      <PersonAvatar name={r.name} color={r.color} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] font-semibold">{r.name}</p>
        <p className="truncate text-[14px] text-muted-foreground">{r.reason ? `${r.reason} · ` : ""}{relative(r.resolvedAt ?? r.createdAt)}</p>
      </div>
      <div className="text-right">
        <p className="text-[16px] font-semibold tabular-nums">{formatMoney(r.amount)}</p>
        {r.status !== "pending" ? <p className="text-[13px] font-medium text-muted-foreground">{outcome[r.status]}</p> : null}
      </div>
    </div>
  );
}

export function Requests() {
  const requests = useBank((s) => s.requests);
  const resolve = useBank((s) => s.resolveRequest);
  const [cancelling, setCancelling] = useState<MoneyRequest | null>(null);
  const pending = requests.filter((r) => r.status === "pending");
  const past = requests.filter((r) => r.status !== "pending");

  return (
    <div className="mt-6">
      <h2 className="text-[15px] font-semibold text-muted-foreground">Pending</h2>
      {pending.length ? <p className="text-[14px] text-muted-foreground">Accept or decline to simulate their answer.</p> : null}
      {pending.length === 0 ? (
        <div className="py-8">
          <p className="text-[18px] font-bold">No open requests</p>
          <p className="mt-1 text-[15px] text-muted-foreground">Enter an amount and tap Request to ask someone.</p>
          <Button asChild size="md" className="mt-4"><Link href="/pay">Request money</Link></Button>
        </div>
      ) : null}
      <ul>
        <AnimatePresence initial={false}>
          {pending.map((r) => (
            <motion.li
              key={r.id} layout exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.24 }}
              className="overflow-hidden border-b" data-testid="pending-request"
            >
              <div className="py-4">
                <Summary r={r} />
                <div className="mt-3.5 grid grid-cols-3 gap-2">
                  <Button size="md" className="px-2 text-[15px]" onClick={() => { resolve(r.id, "accepted"); toast.success(`${formatMoney(r.amount)} received from ${r.name}`); }}>
                    Accept
                  </Button>
                  <Button size="md" variant="secondary" className="px-2 text-[15px]" onClick={() => { resolve(r.id, "declined"); toast(`${r.name} declined`); }}>
                    Decline
                  </Button>
                  <Button size="md" variant="ghost" className="px-2 text-[15px] text-destructive hover:text-destructive" onClick={() => setCancelling(r)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {past.length ? (
        <>
          <h2 className="mt-7 mb-2 text-[15px] font-semibold text-muted-foreground">Past</h2>
          <ul className="grid gap-5 pt-1">{past.map((r) => <li key={r.id}><Summary r={r} /></li>)}</ul>
        </>
      ) : null}
      <ConfirmSheet
        open={cancelling !== null} onClose={() => setCancelling(null)} title="Cancel this request?"
        description={cancelling ? `${cancelling.name} will no longer see your request for ${formatMoney(cancelling.amount)}.` : " "}
        confirmLabel="Cancel request"
        onConfirm={() => { if (cancelling) resolve(cancelling.id, "cancelled"); toast.success("Request cancelled"); }}
      />
    </div>
  );
}
