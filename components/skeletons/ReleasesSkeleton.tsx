import { Skeleton } from "@/components/ui/Skeleton";
import { BOARD_RELEASES } from "@/lib/releases/state";

/**
 * `/admin/releases` while it loads, in the board's own shapes
 * (`components/admin/releases`): each block is the height of what lands on
 * it, so nothing jumps. The two bodies stand under their real section titles
 * inside the page's Suspense; `ReleasesPageSkeleton` adds grey titles for
 * `loading.tsx` (through `AdminSkeleton`). Hidden from screen readers: the
 * surrounding `SkeletonScreen` says what is loading.
 */

/** What the site serves: the version and its kind, the published line. */
export const ServedSkeleton = () => (
  <div
    aria-hidden
    className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5"
  >
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="flex h-9 items-center">
        <Skeleton className="h-7 w-24" />
      </span>
      <Skeleton className="h-[1.625rem] w-12 rounded-full" />
    </div>
    <span className="mt-1 flex h-5 items-center">
      <Skeleton className="h-3 w-80 max-w-full" />
    </span>
  </div>
);

/** One release: version, kind and state badges, the published line and the
 * links beside the button, then its three facts. */
const ReleaseItemSkeleton = () => (
  <li className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="flex h-7 items-center">
            <Skeleton className="h-5 w-16" />
          </span>
          <Skeleton className="h-[1.625rem] w-12 rounded-full" />
          <Skeleton className="h-[1.625rem] w-32 rounded-full" />
        </div>
        <span className="mt-1 flex h-5 items-center">
          <Skeleton className="h-3 w-64 max-w-full" />
        </span>
        <span className="mt-1 flex h-5 items-center">
          <Skeleton className="h-3 w-80 max-w-full" />
        </span>
      </div>
      <Skeleton className="h-9 w-full shrink-0 rounded-field sm:w-36" />
    </div>
    <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-ink-700 pt-4 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i}>
          <span className="flex h-4 items-center">
            <Skeleton className="h-2.5 w-16" />
          </span>
          <span className="mt-1 flex h-5 items-center">
            <Skeleton className="h-3 w-32 max-w-full" />
          </span>
        </div>
      ))}
    </div>
  </li>
);

export const ReleaseListSkeleton = () => (
  <ul aria-hidden className="space-y-3">
    {Array.from({ length: BOARD_RELEASES }, (_, i) => (
      <ReleaseItemSkeleton key={i} />
    ))}
  </ul>
);

/** A section whose title hasn't arrived either: the page-level stand-in. */
const SectionFrame = ({ children }: { children: React.ReactNode }) => (
  <div>
    <span className="flex h-6 items-center">
      <Skeleton className="h-3.5 w-40" />
    </span>
    <span className="mt-1 flex h-5 items-center">
      <Skeleton className="h-3 w-96 max-w-full" />
    </span>
    <div className="mt-4">{children}</div>
  </div>
);

export const ReleasesPageSkeleton = () => (
  <div aria-hidden className="space-y-10">
    <SectionFrame>
      <ServedSkeleton />
    </SectionFrame>
    <SectionFrame>
      <ReleaseListSkeleton />
    </SectionFrame>
  </div>
);
