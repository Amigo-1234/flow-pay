"use client";

import { SubScreen } from "@/components/app/screen";
import { Segmented } from "@/components/app/segmented";
import { SwitchRow } from "@/components/app/setting-row";
import { haptic } from "@/hooks/use-haptics";
import type { NotificationTopic, ThemePreference } from "@/lib/types";
import { useBank } from "@/store/bank";

const topics: { key: NotificationTopic; title: string; detail: string }[] = [
  { key: "payments", title: "Payments", detail: "Money you send and receive" },
  { key: "requests", title: "Requests", detail: "When a request is sent, paid or declined" },
  { key: "card", title: "Card", detail: "Purchases and declines" },
  { key: "account", title: "Account", detail: "Support replies and security changes" },
];

export function NotificationSettings() {
  const notifications = useBank((s) => s.settings.notifications);
  const update = useBank((s) => s.updateSettings);
  return (
    <SubScreen title="Notifications" back="/profile">
      <p className="mt-2 text-[16px] text-muted-foreground">Choose what shows up behind the bell.</p>
      <div className="mt-4">
        {topics.map((t) => (
          <SwitchRow key={t.key} title={t.title} detail={t.detail} checked={notifications[t.key]} onChange={(on) => update({ notifications: { ...notifications, [t.key]: on } })} />
        ))}
      </div>
    </SubScreen>
  );
}

export function PrivacySettings() {
  const settings = useBank((s) => s.settings);
  const update = useBank((s) => s.updateSettings);
  return (
    <SubScreen title="Privacy" back="/profile">
      <div className="mt-4">
        <SwitchRow title="Ask for PIN to pay" detail="Every demo payment needs your PIN" checked={settings.requirePin} onChange={(requirePin) => update({ requirePin })} />
        <SwitchRow title="Hide balance on open" detail="Your balance starts hidden each time" checked={settings.hideBalanceOnOpen} onChange={(hideBalanceOnOpen) => update({ hideBalanceOnOpen })} />
        <SwitchRow title="Hide amounts in lists" detail="Open a transaction to see its amount" checked={settings.hideAmounts} onChange={(hideAmounts) => update({ hideAmounts })} />
      </div>
    </SubScreen>
  );
}

export function AppearanceSettings() {
  const settings = useBank((s) => s.settings);
  const update = useBank((s) => s.updateSettings);
  return (
    <SubScreen title="Appearance" back="/profile">
      <h2 className="mt-6 text-[16px] font-semibold">Theme</h2>
      <Segmented<ThemePreference>
        className="mt-3" label="Theme" value={settings.theme} onChange={(theme) => update({ theme })}
        options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]}
      />
      <div className="mt-5">
        <SwitchRow title="Vibration" detail="On phones that support it" checked={settings.haptics} onChange={(haptics) => { update({ haptics }); haptic(20); }} />
        <SwitchRow title="Reduce motion" detail="Calmer transitions" checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
      </div>
    </SubScreen>
  );
}
