"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { PersonAvatar } from "@/components/app/person-avatar";
import { Sheet } from "@/components/app/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatMoney, parseCents } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";

function SplitForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const contacts = useBank((s) => s.contacts);
  const [raw, setRaw] = useState("");
  const [reason, setReason] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [key] = useState(() => crypto.randomUUID());
  const total = parseCents(raw);
  // Any leftover cents stay with you, so everyone is asked for the same amount.
  const share = Math.floor(total / (picked.length + 1));
  const ready = share > 0 && picked.length > 0;

  const send = () => {
    const bank = useBank.getState();
    for (const contactId of picked) {
      bank.createRequest({ key: `${key}-${contactId}`, contactId, amount: share, reason: reason.trim() || "Split bill" });
    }
    onDone();
    toast.success(`${picked.length} ${picked.length === 1 ? "request" : "requests"} sent`);
    useUi.getState().set({ activityView: "requests" });
    router.push("/activity");
  };

  return (
    <div className="mt-5">
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="split-total">Total bill</Label>
          <Input
            id="split-total" inputMode="decimal" placeholder="$0.00" value={raw && `$${raw}`} autoComplete="off"
            onChange={(e) => { const v = e.target.value.replace(/[^\d.]/g, ""); if (/^\d{0,7}(\.\d{0,2})?$/.test(v)) setRaw(v); }}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="split-reason">What for?</Label>
          <Input id="split-reason" placeholder="Dinner" maxLength={60} value={reason} onChange={(e) => setReason(e.target.value)} autoComplete="off" />
        </div>
      </div>
      <p className="mt-5 text-[15px] font-bold">Split with</p>
      <div className="no-scrollbar -mx-5 mt-2 flex gap-1 overflow-x-auto px-3 pb-1" data-vaul-no-drag>
        {contacts.map((c) => {
          const on = picked.includes(c.id);
          return (
            <button
              key={c.id} type="button" aria-pressed={on} aria-label={c.name}
              onClick={() => setPicked(on ? picked.filter((id) => id !== c.id) : [...picked, c.id])}
              className="press w-[76px] shrink-0 rounded-2xl py-2 text-center outline-none focus-visible:bg-muted"
            >
              <span className="relative mx-auto block size-14">
                <PersonAvatar name={c.name} color={c.color} className={cn("size-14 transition-opacity", picked.length > 0 && !on && "opacity-45")} />
                {on ? <span className="absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full border-2 border-popover bg-brand text-on-brand"><Check className="size-3.5" strokeWidth={3.5} /></span> : null}
              </span>
              <span className="mt-1.5 block truncate px-1 text-[13px] font-medium">{c.name.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 h-6 text-center text-[15px] text-muted-foreground" role="status">
        {ready ? `${formatMoney(share)} each, ${picked.length + 1} people` : "Enter a total and pick people"}
      </p>
      <Button size="xl" className="mt-3 w-full" disabled={!ready} onClick={send}>
        {ready ? `Request ${formatMoney(share)} each` : "Request"}
      </Button>
    </div>
  );
}

export function SplitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Split a bill" description="Sends each person a demo request for an equal share.">
      <SplitForm onDone={onClose} />
    </Sheet>
  );
}
