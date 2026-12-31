"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, PiggyBank, Search, SplitSquareHorizontal, X } from "lucide-react";
import { toast } from "sonner";
import { PersonAvatar } from "@/components/app/person-avatar";
import { ScreenTitle } from "@/components/app/screen";
import { ActionRow } from "@/components/app/setting-row";
import { Sheet } from "@/components/app/sheet";
import { SavingsSheet } from "@/components/money/savings-sheet";
import { Input } from "@/components/ui/input";
import { haptic } from "@/hooks/use-haptics";
import { searchContacts } from "@/lib/search";
import { offers } from "@/lib/seed";
import { useBank } from "@/store/bank";
import { useUi } from "@/store/ui";
import { SplitSheet } from "./split-sheet";

const guides = [
  {
    title: "Spot a payment scam", minutes: 2,
    body: [
      "Scammers rush you. If someone says a payment must happen right now, slow down and call them on a number you already have.",
      "Never share a PIN or sign-in code. No bank, app or government office needs yours to help you.",
      "A screenshot is not proof of payment. Check your own balance before you hand anything over.",
    ],
  },
  {
    title: "Build a starter emergency fund", minutes: 3,
    body: [
      "Begin with a target you can reach, such as $500. It covers many common surprises, like a tire or a clinic visit.",
      "Move a fixed amount on payday, before you spend. Small and regular beats large and occasional.",
      "Keep it separate from everyday money so you only use it when you mean to.",
    ],
  },
  {
    title: "Split costs without the awkwardness", minutes: 2,
    body: [
      "Agree on the split before you book or order, not after.",
      "Send the request the same day with a clear reason. People pay faster when they remember what it was for.",
      "Even splits are quick, but offer an itemised one when someone had much less.",
    ],
  },
];

export function DiscoverScreen() {
  const router = useRouter();
  const contacts = useBank((s) => s.contacts);
  const activeOffer = useBank((s) => s.activeOffer);
  const setOffer = useBank((s) => s.setOffer);
  const setUi = useUi((s) => s.set);
  const [query, setQuery] = useState("");
  const [guide, setGuide] = useState<(typeof guides)[number] | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [splitting, setSplitting] = useState(false);
  const [saving, setSaving] = useState(false);

  const q = query.trim().toLowerCase();
  const people = q ? searchContacts(contacts, q).slice(0, 6) : contacts.slice(9, 18);
  const shownOffers = offers.filter((o) => !q || `${o.title} ${o.detail}`.toLowerCase().includes(q));
  const shownGuides = guides.filter((g) => !q || g.title.toLowerCase().includes(q));
  const nothing = q && !people.length && !shownOffers.length && !shownGuides.length;

  const pay = (id: string) => {
    setUi({ payTo: id });
    router.push("/pay");
  };
  const toggleOffer = (id: string, merchant: string) => {
    haptic(10);
    const next = activeOffer === id ? null : id;
    setOffer(next);
    toast.success(next ? `Added to your card. Try it with a test purchase at ${merchant}.` : "Offer removed");
  };

  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-2xl">
      <ScreenTitle>Discover</ScreenTitle>
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="People, offers and guides" aria-label="Search Discover"
          autoComplete="off" className="rounded-full pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-full"><X className="size-4.5" /></button>
        ) : null}
      </div>

      {nothing ? (
        <div className="py-16 text-center">
          <p className="text-[18px] font-bold">Nothing for “{query}”</p>
          <p className="mt-1 text-[15px] text-muted-foreground">Try a name, a $username or an offer.</p>
        </div>
      ) : null}

      {people.length ? (
        <section className="mt-7">
          <h2 className="text-[20px] font-bold tracking-tight">{q ? "People" : "Pay someone new"}</h2>
          <div className="no-scrollbar -mx-5 mt-2 flex gap-1 overflow-x-auto px-3">
            {people.map((c) => (
              <button key={c.id} type="button" onClick={() => pay(c.id)} aria-label={`Pay ${c.name}`} className="press w-[84px] shrink-0 rounded-2xl py-2 text-center outline-none focus-visible:bg-muted">
                <PersonAvatar name={c.name} color={c.color} className="mx-auto size-16" />
                <span className="mt-2 block truncate px-1 text-[14px] font-medium">{c.name.split(" ")[0]}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {shownOffers.length ? (
        <section className="mt-8">
          <h2 className="text-[20px] font-bold tracking-tight">Card offers</h2>
          <p className="text-[15px] text-muted-foreground">One at a time, used on your next test purchase.</p>
          <div className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5">
            {shownOffers.map((o) => {
              const on = activeOffer === o.id;
              return (
                <button
                  key={o.id} type="button" aria-pressed={on} onClick={() => toggleOffer(o.id, o.merchant)}
                  className="press flex h-44 w-[216px] shrink-0 snap-start flex-col justify-between rounded-3xl p-5 text-left text-white outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  style={{ backgroundColor: o.color }}
                >
                  <span>
                    <span className="figure block text-[34px] leading-tight">{o.title}</span>
                    <span className="mt-0.5 block text-[15px] leading-snug">{o.detail}</span>
                  </span>
                  <span className={on ? "inline-flex h-9 items-center gap-1.5 self-start rounded-full bg-white px-4 text-[14px] font-bold text-black" : "inline-flex h-9 items-center self-start rounded-full bg-black/25 px-4 text-[14px] font-bold"}>
                    {on ? <><Check className="size-4" strokeWidth={3} /> On your card</> : "Add to card"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {!q ? (
        <section className="mt-9">
          <h2 className="text-[20px] font-bold tracking-tight">Tools</h2>
          <div className="mt-1">
            <ActionRow icon={SplitSquareHorizontal} title="Split a bill" detail="Ask a group for equal shares" onClick={() => setSplitting(true)} />
            <ActionRow icon={PiggyBank} title="Grow your savings" detail="Move money or set a goal" onClick={() => setSaving(true)} />
          </div>
        </section>
      ) : null}

      {shownGuides.length ? (
        <section className="mt-8">
          <h2 className="text-[20px] font-bold tracking-tight">Money basics</h2>
          <div className="mt-1">
            {shownGuides.map((g) => (
              <button key={g.title} type="button" onClick={() => { setGuide(g); setGuideOpen(true); }} className="flex w-full items-center gap-4 border-b py-4 text-left outline-none last:border-0 focus-visible:bg-muted">
                <span className="flex-1">
                  <span className="block text-[17px] leading-snug font-semibold">{g.title}</span>
                  <span className="text-[14px] text-muted-foreground">{g.minutes} min read</span>
                </span>
                <ChevronRight className="size-5 text-muted-foreground" />
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <Sheet open={guideOpen} onClose={() => setGuideOpen(false)} title={guide?.title ?? "Guide"}>
        <div className="mt-4 grid gap-4 pb-4 text-[17px] leading-relaxed">{guide?.body.map((p) => <p key={p}>{p}</p>)}</div>
      </Sheet>
      <SplitSheet open={splitting} onClose={() => setSplitting(false)} />
      <SavingsSheet open={saving} onClose={() => setSaving(false)} />
    </div>
  );
}
