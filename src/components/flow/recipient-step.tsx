"use client";

import { useMemo, useState } from "react";
import { Search, UserPlus, X } from "lucide-react";
import { ContactSheet } from "@/components/app/contact-sheet";
import { PersonAvatar } from "@/components/app/person-avatar";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/money";
import { searchContacts } from "@/lib/search";
import type { Contact } from "@/lib/types";
import { useBank } from "@/store/bank";

function Row({ contact, onPick }: { contact: Contact; onPick: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onPick(contact.id)}
      className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-muted active:bg-muted"
    >
      <PersonAvatar name={contact.name} color={contact.color} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold">{contact.name}</span>
        <span className="block truncate text-[14px] text-muted-foreground">${contact.username}</span>
      </span>
    </button>
  );
}

export function RecipientStep({
  amount, paying, onPick,
}: { amount: number; paying: boolean; onPick: (id: string) => void }) {
  const contacts = useBank((s) => s.contacts);
  const recentIds = useBank((s) => s.recentIds);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);

  const recents = recentIds.flatMap((id) => contacts.find((c) => c.id === id) ?? []);
  const results = useMemo(() => searchContacts(contacts, query), [contacts, query]);
  const suggested = contacts.filter((c) => !recentIds.includes(c.id));

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col">
      <div className="px-5 pt-2">
        <p className="figure text-center text-[34px]">{formatMoney(amount)}</p>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, $username, email or phone" aria-label="Search people"
            autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search"
            className="rounded-full pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button" aria-label="Clear search" onClick={() => setQuery("")}
              className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-full"
            >
              <X className="size-4.5" />
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(var(--safe-bottom)+24px)]">
        {query ? (
          results.length ? (
            results.map((c) => <Row key={c.id} contact={c} onPick={onPick} />)
          ) : (
            <div className="py-10 text-center">
              <p className="text-[17px] font-semibold">No one matches “{query}”</p>
              <p className="mt-1 text-[15px] text-muted-foreground">Create a demo person to use instead.</p>
            </div>
          )
        ) : (
          <>
            {recents.length ? (
              <>
                <h3 className="mt-3 mb-2 text-[15px] font-bold">Recent</h3>
                <div className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-3">
                  {recents.map((c) => (
                    <button
                      key={c.id} type="button" onClick={() => onPick(c.id)} aria-label={c.name}
                      className="press w-[76px] shrink-0 rounded-2xl py-2 text-center outline-none focus-visible:bg-muted"
                    >
                      <PersonAvatar name={c.name} color={c.color} className="mx-auto size-14" />
                      <span className="mt-1.5 block truncate px-1 text-[13px] font-medium">{c.name.split(" ")[0]}</span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}
            <h3 className="mt-5 mb-1 text-[15px] font-bold">Suggested</h3>
            {suggested.map((c) => <Row key={c.id} contact={c} onPick={onPick} />)}
          </>
        )}
        <button
          type="button" onClick={() => setCreating(true)}
          className="-mx-3 flex w-[calc(100%+24px)] items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-muted"
        >
          <span className="grid size-12 place-items-center rounded-full bg-muted"><UserPlus className="size-5" /></span>
          <span className="text-[16px] font-semibold">Create a demo person</span>
        </button>
      </div>

      <ContactSheet
        open={creating} onClose={() => setCreating(false)} initialName={query.startsWith("$") ? "" : query}
        submitLabel={paying ? "Create and pay" : "Create and request"}
        onCreated={(c) => onPick(c.id)}
      />
    </div>
  );
}
