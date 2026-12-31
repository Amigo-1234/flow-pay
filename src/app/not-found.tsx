import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 pt-16">
      <h1 className="text-[34px] font-bold tracking-tight">This page does not exist</h1>
      <p className="mt-2 text-[17px] text-muted-foreground">Your virtual balance is safe where you left it.</p>
      <Button asChild size="xl" className="mt-8"><Link href="/">Go to Money</Link></Button>
    </div>
  );
}
