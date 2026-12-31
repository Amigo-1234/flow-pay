import { Skeleton } from "@/components/ui/skeleton";

/** Shown while the saved demo account loads from this device. */
export function ShellSkeleton({ pathname }: { pathname: string }) {
  if (pathname === "/pay") return <div className="h-dvh bg-brand" aria-busy="true" />;
  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-5xl" aria-busy="true" aria-label="Loading">
      <div className="flex items-center justify-between py-2">
        <Skeleton className="size-10 rounded-full" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <Skeleton className="mt-6 h-4 w-32 rounded-full" />
      <Skeleton className="mt-3 h-14 w-64 rounded-2xl" />
      <div className="mt-6 grid max-w-lg grid-cols-2 gap-2.5">
        <Skeleton className="h-13 rounded-full" />
        <Skeleton className="h-13 rounded-full" />
      </div>
      <div className="mt-10 space-y-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/5 rounded-full" />
              <Skeleton className="h-3 w-1/4 rounded-full" />
            </div>
            <Skeleton className="h-4 w-14 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
