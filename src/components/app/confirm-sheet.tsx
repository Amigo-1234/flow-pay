"use client";

import { Button } from "@/components/ui/button";
import { Sheet } from "./sheet";

export function ConfirmSheet({
  open, onClose, title, description, confirmLabel, onConfirm,
}: {
  open: boolean; onClose: () => void; title: string; description: string;
  confirmLabel: string; onConfirm: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title} description={description}>
      <div className="mt-6 grid gap-2.5">
        <Button size="xl" variant="destructive" onClick={() => { onConfirm(); onClose(); }}>
          {confirmLabel}
        </Button>
        <Button size="xl" variant="secondary" onClick={onClose}>Cancel</Button>
      </div>
    </Sheet>
  );
}
