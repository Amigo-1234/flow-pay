import type { Metadata } from "next";
import { NotificationSettings } from "@/components/profile/preferences";

export const metadata: Metadata = { title: "Notification preferences" };
export default function Page() {
  return <NotificationSettings />;
}
