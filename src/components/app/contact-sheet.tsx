"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBank } from "@/store/bank";
import type { Contact } from "@/lib/types";
import { Sheet } from "./sheet";

function ContactForm({
  initialName, submitLabel, onCreated,
}: { initialName: string; submitLabel: string; onCreated: (c: Contact) => void }) {
  const addContact = useBank((s) => s.addContact);
  const [form, setForm] = useState({ name: initialName, username: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const derived = form.name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const username = form.username || derived;
    const result = addContact({
      ...form, username, email: form.email || `${username}@example.com`, phone: form.phone || "(555) 010-0199",
    });
    if (result.ok) onCreated(result.value);
    else setError(result.error);
  };

  const field = (id: keyof typeof form, label: string, placeholder: string, type = "text") => (
    <div className="grid gap-1.5">
      <Label htmlFor={`contact-${id}`}>{label}</Label>
      <Input
        id={`contact-${id}`} type={type} value={form[id]} placeholder={placeholder} autoComplete="off"
        autoCapitalize={id === "name" ? "words" : "none"}
        onChange={(e) => { setForm({ ...form, [id]: e.target.value }); setError(""); }}
      />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="mt-5 grid gap-4">
      {field("name", "Full name", "Alex Rivera")}
      {field("username", "$username", derived || "alexrivera")}
      {field("email", "Email (optional)", "alex@example.com", "email")}
      {field("phone", "Phone (optional)", "(555) 010-0199", "tel")}
      {error ? <p role="alert" className="text-[15px] font-medium text-destructive">{error}</p> : null}
      <Button size="xl" type="submit" disabled={!form.name.trim()}>{submitLabel}</Button>
    </form>
  );
}

export function ContactSheet({
  open, onClose, onCreated, initialName = "", submitLabel = "Create person",
}: {
  open: boolean; onClose: () => void; onCreated: (c: Contact) => void;
  initialName?: string; submitLabel?: string;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Create a demo person" description="Made up people only. Saved on this device.">
      <ContactForm
        initialName={initialName} submitLabel={submitLabel}
        onCreated={(c) => { onClose(); onCreated(c); }}
      />
    </Sheet>
  );
}
