"use client";

import { SubScreen } from "@/components/app/screen";
import { Segmented } from "@/components/app/segmented";
import { SwitchRow } from "@/components/app/setting-row";
import { haptic } from "@/hooks/use-haptics";
import type { NotificationTopic, ThemePreference } from "@/lib/types";
import { useAccount } from "@/store/account";

const topics: { key: NotificationTopic; title: string; detail: string }[] = [
  { key: "orders", title: "Orders", detail: "When a purchase or sale fills or is rejected" },
  { key: "funding", title: "Deposits and withdrawals", detail: "When cash moves in or out" },
  { key: "income", title: "Income", detail: "Dividends and interest" },
  { key: "account", title: "Account", detail: "Security changes and support" },
];

export function NotificationSettings() {
  const notifications = useAccount((s) => s.settings.notifications);
  const update = useAccount((s) => s.updateSettings);
  return (
    <SubScreen title="Notifications" back="/profile">
      <p className="mt-2 text-[16px] text-muted-foreground">Choose what shows up behind the bell.</p>
      <div className="panel mt-5 px-4 py-1">
        {topics.map((t) => (
          <SwitchRow key={t.key} title={t.title} detail={t.detail} checked={notifications[t.key]} onChange={(on) => update({ notifications: { ...notifications, [t.key]: on } })} />
        ))}
      </div>
    </SubScreen>
  );
}

export function PrivacySettings() {
  const settings = useAccount((s) => s.settings);
  const update = useAccount((s) => s.updateSettings);
  return (
    <SubScreen title="Privacy and security" back="/profile">
      <div className="panel mt-5 px-4 py-1">
        <SwitchRow title="Ask for PIN on orders" detail="Withdrawals always ask for it" checked={settings.pinForOrders} onChange={(pinForOrders) => update({ pinForOrders })} />
        <SwitchRow title="Hide values on open" detail="Your portfolio value starts hidden each time" checked={settings.hideBalanceOnOpen} onChange={(hideBalanceOnOpen) => update({ hideBalanceOnOpen })} />
        <SwitchRow title="Hide amounts in activity" detail="Open a transaction to see its amount" checked={settings.hideAmounts} onChange={(hideAmounts) => update({ hideAmounts })} />
      </div>
    </SubScreen>
  );
}

export function AppearanceSettings() {
  const settings = useAccount((s) => s.settings);
  const update = useAccount((s) => s.updateSettings);
  return (
    <SubScreen title="Appearance" back="/profile">
      <h2 className="mt-6 text-[16px] font-semibold">Theme</h2>
      <Segmented<ThemePreference>
        className="mt-3" label="Theme" value={settings.theme} onChange={(theme) => update({ theme })}
        options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }]}
      />
      <div className="panel mt-6 px-4 py-1">
        <SwitchRow title="Vibration" detail="On phones that support it" checked={settings.haptics} onChange={(haptics) => { update({ haptics }); haptic(20); }} />
        <SwitchRow title="Reduce motion" detail="Calmer transitions" checked={settings.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} />
      </div>
    </SubScreen>
  );
}
