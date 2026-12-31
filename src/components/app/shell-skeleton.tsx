import { Skeleton } from "@/components/ui/skeleton";

/** Shown while the saved portfolio loads from this device. */
export function ShellSkeleton() {
  return (
    <div className="mx-auto max-w-xl px-5 lg:max-w-6xl lg:px-10" aria-busy="true" aria-label="Loading">
      <div className="flex items-center gap-3 py-2">
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="h-5 w-40 rounded-full" />
      </div>
      <Skeleton className="mt-6 h-4 w-32 rounded-full" />
      <Skeleton className="mt-3 h-13 w-64 rounded-2xl" />
      <Skeleton className="mt-3 h-4 w-44 rounded-full" />
      <Skeleton className="mt-8 h-52 w-full rounded-3xl" />
      <div className="mt-8 flex justify-between gap-4 px-2">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="size-14 rounded-full" />)}
      </div>
      <div className="mt-9 space-y-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-11 rounded-full" />
            <Skeleton className="h-4 flex-1 rounded-full" />
            <Skeleton className="h-4 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
