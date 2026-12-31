"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CircleHelp, FlaskConical, KeyRound, Lock, Moon, Palette, RotateCcw, UserRound } from "lucide-react";
import { toast } from "sonner";
import { ConfirmSheet } from "@/components/app/confirm-sheet";
import { PersonAvatar } from "@/components/app/person-avatar";
import { SubScreen } from "@/components/app/screen";
import { ActionRow, LinkRow, SwitchRow } from "@/components/app/setting-row";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { useBank } from "@/store/bank";

export function ProfileScreen() {
  const router = useRouter();
  const { profile, settings, updateSettings, resetAll } = useBank();
  const [resetting, setResetting] = useState(false);
  const isDark = settings.theme === "dark" || (settings.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <SubScreen title="Settings" back="/">
      <div className="mt-5 flex items-center gap-4">
        <PersonAvatar name={profile.name} image={profile.avatar} color="#1d211e" className="size-18" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[20px] font-bold tracking-tight">{profile.name}</p>
          <p className="truncate text-[15px] text-muted-foreground">${profile.username}</p>
        </div>
        <Button asChild size="md" variant="secondary"><Link href="/profile/edit">Edit</Link></Button>
      </div>

      <div className="mt-6 border-t pt-3">
        <LinkRow href="/profile/edit" icon={UserRound} title="Personal information" detail={profile.email} />
        <LinkRow href="/profile/notifications" icon={Bell} title="Notifications" />
        <LinkRow href="/profile/privacy" icon={Lock} title="Privacy" />
        <LinkRow href="/profile/pin" icon={KeyRound} title="Change demo PIN" />
      </div>
      <div className="mt-3 border-t pt-3">
        <SwitchRow icon={Moon} title="Dark mode" checked={isDark} onChange={(on) => updateSettings({ theme: on ? "dark" : "light" })} />
        <LinkRow href="/profile/appearance" icon={Palette} title="Appearance" value={settings.theme[0].toUpperCase() + settings.theme.slice(1)} />
      </div>
      <div className="mt-3 border-t pt-3">
        <LinkRow href="/profile/demo" icon={FlaskConical} title="Demo settings" detail="Balance, test payments and sample data" />
        <LinkRow href="/profile/help" icon={CircleHelp} title="Help and support" />
        <ActionRow icon={RotateCcw} title="Reset demo account" danger onClick={() => setResetting(true)} />
      </div>
      <p className="mt-6 text-[14px] text-muted-foreground">{brand.name} is a prototype. It is not a bank and holds no real money.</p>

      <ConfirmSheet
        open={resetting} onClose={() => setResetting(false)} title="Reset demo account?"
        description="Your profile, balance, PIN, people and history go back to the original sample data. This cannot be undone."
        confirmLabel="Reset everything"
        onConfirm={() => { resetAll(); toast.success("Demo account reset"); router.push("/"); }}
      />
    </SubScreen>
  );
}
