import type { Metadata } from "next";
import { ChangePin } from "@/components/profile/change-pin";

export const metadata: Metadata = { title: "Change demo PIN" };
export default function Page() {
  return <ChangePin />;
}
