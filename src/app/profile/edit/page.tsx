import type { Metadata } from "next";
import { EditProfile } from "@/components/profile/edit-profile";

export const metadata: Metadata = { title: "Personal information" };
export default function Page() {
  return <EditProfile />;
}
