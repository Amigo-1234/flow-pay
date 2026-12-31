"use client";

import type { ReactNode } from "react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

/** Bottom sheet with drag-to-dismiss. */
export function Sheet({
  open, onClose, title, description, children, hideTitle, className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  hideTitle?: boolean;
  className?: string;
}) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerContent aria-describedby={description ? undefined : ""}>
        <div className={cn("overflow-y-auto overscroll-contain px-5 pt-4 pb-[calc(var(--safe-bottom)+20px)]", className)}>
          <DrawerTitle className={cn("text-[22px] font-bold tracking-tight", hideTitle && "sr-only")}>
            {title}
          </DrawerTitle>
          {description ? (
            <DrawerDescription className="mt-1 text-[15px]">{description}</DrawerDescription>
          ) : null}
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
