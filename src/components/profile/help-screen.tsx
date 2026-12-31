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
import { useAccount } from "@/store/account";

const questions = [
  ["Is any of this real money?", `No. ${brand.name} is a practice platform. Prices, funds, trades and returns are simulated and stay in this browser.`],
  ["Where do the prices come from?", "They are generated on your device to behave like real markets, including falls. They do not follow actual market prices."],
  ["How is my return worked out?", "Your total return is the gain or loss on what you hold, plus booked results from sales, plus dividends and interest. Deposits and withdrawals are left out."],
  ["What is average purchase price?", "The total you paid for the units you still hold, divided by the number of units. Buying more at a different price moves it."],
  ["What is my PIN?", `It starts as ${brand.defaultPin}. You can change it from Profile. Resetting everything brings it back to ${brand.defaultPin}.`],
  ["Why is my withdrawal still processing?", "Practice withdrawals take about a minute, so you can see each stage. You can cancel while one is processing."],
  ["Why was my order rejected?", "The next order was set to be rejected in Practice settings. No funds or units move when that happens."],
];

export function HelpScreen() {
  const [open, setOpen] = useState<number | null>(0);
  const [message, setMessage] = useState("");
  const notify = useAccount((s) => s.notify);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    notify({ topic: "account", title: "We got your message", body: `“${message.trim().slice(0, 80)}” was saved on this device as a practice message.` });
    setMessage("");
    toast.success("Message saved on this device. Nothing was sent.");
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
        <Label htmlFor="message" className="text-[20px] font-bold tracking-tight">Contact support</Label>
        <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} placeholder="What can we help with?" className="min-h-28" />
        <Button size="xl" type="submit" disabled={!message.trim()}>Save message</Button>
      </form>
    </SubScreen>
  );
}
