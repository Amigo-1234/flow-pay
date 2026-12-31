import type { Metadata } from "next";
import { AppearanceSettings } from "@/components/profile/preferences";

export const metadata: Metadata = { title: "Appearance" };
export default function Page() {
  return <AppearanceSettings />;
}
