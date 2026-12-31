import type { Metadata } from "next";
import { DemoSettings } from "@/components/profile/demo-settings";

export const metadata: Metadata = { title: "Demo settings" };
export default function Page() {
  return <DemoSettings />;
}
