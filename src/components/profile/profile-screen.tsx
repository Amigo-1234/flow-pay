"use client";

import Link from "next/link";
import { Bell, CircleHelp, KeyRound, Lock, Moon, Palette, SlidersHorizontal, UserRound } from "lucide-react";
import { PersonAvatar } from "@/components/app/person-avatar";
import { ScreenTitle } from "@/components/app/screen";
import { LinkRow, SwitchRow } from "@/components/app/setting-row";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { useAccount } from "@/store/account";

export function ProfileScreen() {
  const { profile, settings, updateSettings, transactions } = useAccount();
  const isDark = settings.theme === "dark" || (settings.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  const first = transactions.at(-1)?.createdAt;

  return (
    <div className="mx-auto max-w-xl px-5">
      <ScreenTitle>Profile</ScreenTitle>
      <div className="mt-3 flex items-center gap-4">
        <PersonAvatar name={profile.name} image={profile.avatar} className="size-18" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[20px] font-bold tracking-tight">{profile.name}</p>
          <p className="truncate text-[15px] text-muted-foreground">
            {first ? `Investing since ${new Date(first).toLocaleDateString(brand.locale, { month: "short", year: "numeric" })}` : profile.email}
          </p>
        </div>
        <Button asChild size="md" variant="secondary"><Link href="/profile/edit">Edit</Link></Button>
      </div>

      <div className="panel mt-7 px-4 py-1">
        <LinkRow href="/profile/edit" icon={UserRound} title="Personal information" detail={profile.email} />
        <LinkRow href="/profile/privacy" icon={Lock} title="Privacy and security" />
        <LinkRow href="/profile/pin" icon={KeyRound} title="Change PIN" />
        <LinkRow href="/profile/notifications" icon={Bell} title="Notifications" />
      </div>
      <div className="panel mt-3 px-4 py-1">
        <SwitchRow icon={Moon} title="Dark mode" checked={isDark} onChange={(on) => updateSettings({ theme: on ? "dark" : "light" })} />
        <LinkRow href="/profile/appearance" icon={Palette} title="Appearance" value={settings.theme[0].toUpperCase() + settings.theme.slice(1)} />
      </div>
      <div className="panel mt-3 px-4 py-1">
        <LinkRow href="/profile/practice" icon={SlidersHorizontal} title="Practice settings" detail="New portfolio, test orders and sample data" />
        <LinkRow href="/profile/help" icon={CircleHelp} title="Help and support" />
      </div>
      <p className="mt-6 text-[14px] leading-relaxed text-muted-foreground">
        {brand.name} is a practice platform using simulated prices and funds. It is not a broker, holds no real assets and does not give investment advice.
      </p>
    </div>
  );
}
