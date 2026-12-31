"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { SubScreen } from "@/components/app/screen";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { brand } from "@/config/brand";
import { useBank } from "@/store/bank";

const questions = [
  ["Is any of this real money?", `No. ${brand.name} is a prototype. Every balance, person, card and payment is made up and stays in this browser.`],
  ["What is my demo PIN?", `It starts as ${brand.defaultPin}. You can change it in Settings. If you forget it, resetting the demo account brings back ${brand.defaultPin}.`],
  ["Why did my payment fail?", "Either the next payment was set to fail in Demo settings, or the amount was more than your virtual balance. Failed payments never take money."],
  ["Can I cancel a payment?", "Yes, while it is pending. Open it in Activity and choose Cancel payment. The money returns to your balance."],
  ["Why was my card declined?", "Check whether the card is frozen, whether that type of purchase is on, and your spending limits. The transaction shows the exact reason."],
  ["Where is my data kept?", "In your browser’s local storage. Clearing site data or resetting the demo account removes it."],
];

export function HelpScreen() {
  const [open, setOpen] = useState<number | null>(0);
  const [message, setMessage] = useState("");
  const notify = useBank((s) => s.notify);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    notify({ topic: "account", title: "We got your message", body: `“${message.trim().slice(0, 80)}” was logged as a demo support note.` });
    setMessage("");
    toast.success("Demo message logged. Nothing was sent.");
  };

  return (
    <SubScreen title="Help and support" back="/profile">
      <div className="mt-4">
        {questions.map(([q, a], i) => (
          <div key={q} className="border-b">
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-4 text-left text-[17px] font-semibold outline-none focus-visible:underline">
              {q}
              <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.18 }}><Plus className="size-5 text-muted-foreground" /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === i ? (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                  <p className="pb-5 text-[16px] leading-relaxed text-muted-foreground">{a}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="mt-9 grid gap-3">
        <Label htmlFor="message" className="text-[20px] font-bold tracking-tight">Message demo support</Label>
        <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} placeholder="What went wrong?" className="min-h-28" />
        <Button size="xl" type="submit" disabled={!message.trim()}>Send demo message</Button>
      </form>
    </SubScreen>
  );
}
