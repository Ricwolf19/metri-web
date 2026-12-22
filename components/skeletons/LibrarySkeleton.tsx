import { Skeleton } from "@/components/ui/Skeleton";

/**
 * A library's results while a browse loads (foods, filtered, sorted or
 * searched): the list's own header and rows in grey, at the list's row
 * height, so the page holds still when the answer lands.
 */
export const LibraryResultsSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <div
    aria-hidden
    className="overflow-hidden rounded-card border border-ink-600 bg-ink-800"
  >
    <div className="flex items-center gap-4 border-b border-ink-700 bg-ink-850 px-4 py-2.5 sm:px-5">
      <Skeleton className="h-2.5 w-28" />
      <Skeleton className="ml-auto h-2.5 w-10" />
      <Skeleton className="hidden h-2.5 w-44 sm:block" />
    </div>
    <div className="divide-y divide-ink-700">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-2.5 w-1/3" />
          </span>
          <Skeleton className="h-3.5 w-12" />
          <Skeleton className="hidden h-3.5 w-44 sm:block" />
        </div>
      ))}
    </div>
  </div>
);
