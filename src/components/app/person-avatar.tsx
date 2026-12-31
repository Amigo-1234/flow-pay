import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function PersonAvatar({
  name, color, image, className,
}: { name: string; color?: string; image?: string | null; className?: string }) {
  return (
    <Avatar className={cn("size-12 after:hidden", className)} aria-hidden>
      {image ? <AvatarImage src={image} alt="" /> : null}
      <AvatarFallback
        className="@container font-semibold text-white"
        style={{ backgroundColor: color ?? "var(--deep)" }}
      >
        <span className="text-[36cqw] leading-none tracking-tight">{initials(name)}</span>
      </AvatarFallback>
    </Avatar>
  );
}
