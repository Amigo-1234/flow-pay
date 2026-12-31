import type { Metadata } from "next";
import { PracticeSettings } from "@/components/profile/practice-settings";

export const metadata: Metadata = { title: "Practice settings" };
export default function Page() {
  return <PracticeSettings />;
}
