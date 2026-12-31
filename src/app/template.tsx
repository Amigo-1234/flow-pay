"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { tabs } from "@/components/app/nav";

/** Remembered between screens so a push slides forward and a pop slides back. */
let previous: string | null = null;

function rank(path: string) {
  const tab = tabs.findIndex((t) => t.href === path);
  return tab >= 0 ? tab : 10 + path.split("/").length;
}

export default function Template({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const from = previous;
  const moved = from !== null && from !== pathname;
  const direction = moved && rank(pathname) < rank(from) ? -1 : 1;

  useEffect(() => {
    previous = pathname;
  }, [pathname]);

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
