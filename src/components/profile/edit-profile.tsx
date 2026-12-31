"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PersonAvatar } from "@/components/app/person-avatar";
import { SubScreen } from "@/components/app/screen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toAvatar } from "@/lib/image";
import { useBank } from "@/store/bank";

export function EditProfile() {
  const router = useRouter();
  const profile = useBank((s) => s.profile);
  const contacts = useBank((s) => s.contacts);
  const updateProfile = useBank((s) => s.updateProfile);
  const [form, setForm] = useState(profile);
  const [error, setError] = useState<{ field: string; text: string } | null>(null);
  const file = useRef<HTMLInputElement>(null);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (!chosen) return;
    try {
      const avatar = await toAvatar(chosen);
      setForm((f) => ({ ...f, avatar }));
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const username = form.username.replace(/^\$/, "").trim().toLowerCase();
    if (!form.name.trim()) return setError({ field: "name", text: "Enter your name." });
    if (!/^[a-z0-9_]{2,20}$/.test(username))
      return setError({ field: "username", text: "Use 2 to 20 letters, numbers or underscores." });
    if (contacts.some((c) => c.username === username))
      return setError({ field: "username", text: `$${username} is already taken.` });
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError({ field: "email", text: "Enter an email like name@example.com." });
    updateProfile({ ...form, name: form.name.trim(), username });
    toast.success("Profile saved");
    router.push("/profile");
  };

  const field = (id: "name" | "username" | "email" | "phone" | "city", label: string, type = "text") => (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id} type={type} value={form[id]} autoComplete="off" maxLength={60} autoCapitalize={id === "name" || id === "city" ? "words" : "none"}
        aria-invalid={error?.field === id} aria-describedby={error?.field === id ? `${id}-error` : undefined}
        onChange={(e) => { setForm({ ...form, [id]: e.target.value }); setError(null); }}
      />
      {error?.field === id ? <p id={`${id}-error`} role="alert" className="text-[14px] font-medium text-destructive">{error.text}</p> : null}
    </div>
  );

  return (
    <SubScreen title="Personal information" back="/profile">
      <form onSubmit={save} noValidate className="mt-6 grid gap-5">
        <div className="flex items-center gap-4">
          <PersonAvatar name={form.name || "?"} image={form.avatar} color="#1d211e" className="size-20" />
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="md" variant="secondary" onClick={() => file.current?.click()}>Change photo</Button>
            {form.avatar ? <Button type="button" size="md" variant="ghost" onClick={() => setForm({ ...form, avatar: null })}>Remove</Button> : null}
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={pick} aria-label="Profile photo" />
        </div>
        {field("name", "Full name")}
        {field("username", "$username")}
        {field("email", "Demo email", "email")}
        {field("phone", "Demo phone", "tel")}
        {field("city", "City")}
        <p className="text-[14px] text-muted-foreground">Saved only in this browser. Use made up details.</p>
        <Button size="xl" type="submit">Save</Button>
      </form>
    </SubScreen>
  );
}
