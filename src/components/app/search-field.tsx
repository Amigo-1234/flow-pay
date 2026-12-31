"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchField({
  value, onChange, placeholder, label, autoFocus,
}: { value: string; onChange: (v: string) => void; placeholder: string; label: string; autoFocus?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);
  return (
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={ref} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label}
        autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search"
        className="border-border bg-card pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="absolute top-1/2 right-1.5 grid size-10 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <X className="size-4.5" />
        </button>
      ) : null}
    </div>
  );
}
