import type { Metadata } from "next";
import { HelpScreen } from "@/components/profile/help-screen";

export const metadata: Metadata = { title: "Help and support" };
export default function Page() {
  return <HelpScreen />;
}
