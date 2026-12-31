"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { tabs } from "@/components/app/nav";
import { lastPath, recordPath } from "@/lib/navigation";

/** Tabs slide sideways in order; anything deeper pushes in from the right. */
function rank(path: string) {
  const tab = tabs.findIndex((t) => t.href === path);
  return tab >= 0 ? tab : 10 + path.split("/").length;
}

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const from = lastPath();
  const moved = from !== null && from !== pathname;
  const direction = moved && rank(pathname) < rank(from) ? -1 : 1;

  useEffect(() => recordPath(pathname), [pathname]);

  return (
    <motion.div
      initial={moved ? { x: 28 * direction, opacity: 0 } : false}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 40, opacity: { duration: 0.18 } }}
    >
      {children}
    </motion.div>
  );
}
