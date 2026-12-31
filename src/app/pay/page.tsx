import type { Metadata } from "next";
import { PayScreen } from "@/components/flow/pay-screen";

export const metadata: Metadata = { title: "Payment" };
export default function Page() {
  return <PayScreen />;
}
