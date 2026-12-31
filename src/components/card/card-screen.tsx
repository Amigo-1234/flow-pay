"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Globe, Nfc, ShoppingBag, Snowflake, Store } from "lucide-react";
import { toast } from "sonner";
import { ScreenTitle } from "@/components/app/screen";
import { SwitchRow } from "@/components/app/setting-row";
import { Sheet } from "@/components/app/sheet";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { haptic } from "@/hooks/use-haptics";
import { formatMoney, formatShort } from "@/lib/money";
import { merchants, offers, type Merchant } from "@/lib/seed";
import type { CardTheme } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useBank } from "@/store/bank";
import { cardThemes } from "./card-face";
import { TiltCard } from "./tilt-card";

function Limit({ label, value, max, step, onChange }: { label: string; value: number; max: number; step: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState<number | null>(null);
  return (
    <div className="py-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[16px] font-semibold">{label}</span>
        <span className="text-[18px] font-semibold tabular-nums">{formatShort(draft ?? value)}</span>
      </div>
      <Slider
        className="mt-4 h-7" aria-label={label} value={[draft ?? value]} min={step} max={max} step={step}
        onValueChange={([v]) => setDraft(v)}
        onValueCommit={([v]) => { onChange(v); setDraft(null); }}
      />
    </div>
  );
}

export function CardScreen() {
  const { profile, card, updateCard, purchase, activeOffer } = useBank();
  const [flipped, setFlipped] = useState(false);
  const [testing, setTesting] = useState(false);

  const buy = (m: Merchant) => {
    const result = purchase(m);
    setTesting(false);
    if (result.ok) {
      haptic([10, 40, 20]);
      toast.success(`${formatMoney(result.value.amount)} at ${m.name}`);
    } else {
      haptic([20, 50, 20]);
      toast.error(result.error);
    }
  };

  const freeze = (frozen: boolean) => {
    haptic(14);
    updateCard({ frozen });
    toast.success(frozen ? "Card frozen" : "Card ready to use");
  };

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-5xl lg:px-10">
      <ScreenTitle>Card</ScreenTitle>
      <div className="lg:grid lg:grid-cols-2 lg:gap-16">
        <div className="mt-5">
          <TiltCard theme={card.theme} name={profile.name} frozen={card.frozen} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button size="xl" variant="secondary" className="px-3 text-[16px]" onClick={() => setFlipped(!flipped)}>
              {flipped ? "Hide details" : "Show details"}
            </Button>
            <Button size="xl" variant="ink" className="px-3 text-[16px]" onClick={() => setTesting(true)}>Test purchase</Button>
          </div>

          <h2 className="mt-9 text-[20px] font-bold tracking-tight">Style</h2>
          <div role="radiogroup" aria-label="Card style" className="mt-4 grid grid-cols-4 gap-2">
            {(Object.keys(cardThemes) as CardTheme[]).map((key) => {
              const t = cardThemes[key];
              const active = card.theme === key;
              return (
                <button
                  key={key} type="button" role="radio" aria-checked={active}
                  onClick={() => { haptic(); updateCard({ theme: key }); setFlipped(false); }}
                  className="press self-start rounded-2xl text-center outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="grid aspect-[1.35] place-items-center rounded-2xl border border-foreground/10" style={{ backgroundColor: t.face, color: t.ink }}>
                    {active ? (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 24 }}>
                        <Check className="size-6" strokeWidth={3} />
                      </motion.span>
                    ) : null}
                  </span>
                  <span className={cn("mt-2 block text-[13px] leading-tight", active ? "font-semibold" : "text-muted-foreground")}>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-9 lg:mt-5">
          <h2 className="text-[20px] font-bold tracking-tight">Controls</h2>
          <div className="mt-1">
            <SwitchRow icon={Snowflake} title="Freeze card" detail="Declines every purchase" checked={card.frozen} onChange={freeze} />
            <SwitchRow icon={ShoppingBag} title="Online purchases" checked={card.online} onChange={(online) => updateCard({ online })} />
            <SwitchRow icon={Nfc} title="Contactless" checked={card.contactless} onChange={(contactless) => updateCard({ contactless })} />
            <SwitchRow icon={Globe} title="International" checked={card.international} onChange={(international) => updateCard({ international })} />
          </div>
          <h2 className="mt-8 border-t pt-7 text-[20px] font-bold tracking-tight">Spending limits</h2>
          <div className="mt-1">
            <Limit label="Per purchase" value={card.purchaseLimit} max={300_000} step={5_000} onChange={(purchaseLimit) => updateCard({ purchaseLimit })} />
            <Limit label="Per day" value={card.dailyLimit} max={500_000} step={10_000} onChange={(dailyLimit) => updateCard({ dailyLimit })} />
          </div>
        </div>
      </div>

      <Sheet open={testing} onClose={() => setTesting(false)} title="Test purchase" description="Pick a made up shop. Your card controls and limits decide what happens.">
        <div className="mt-3">
          {merchants.map((m) => {
            const offer = offers.find((o) => o.id === activeOffer && o.merchant === m.name);
            return (
              <button
                key={m.name} type="button" onClick={() => buy(m)}
                className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-2xl px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:bg-muted active:bg-muted"
              >
                <span className="grid size-12 place-items-center rounded-full bg-muted"><Store className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-semibold">{m.name}</span>
                  <span className="block text-[14px] text-muted-foreground">{m.channel}{offer ? `, ${offer.percent}% off active` : ""}</span>
                </span>
                <span className="text-[16px] font-semibold tabular-nums">{formatMoney(m.amount)}</span>
              </button>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}
