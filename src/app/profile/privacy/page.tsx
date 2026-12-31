import type { Metadata } from "next";
import { PrivacySettings } from "@/components/profile/preferences";

export const metadata: Metadata = { title: "Privacy and security" };
export default function Page() {
  return <PrivacySettings />;
}
