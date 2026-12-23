import { SkeletonRailFrame } from "@/components/admin/AdminFrame";
import { ADMIN_PAGE_FRAME } from "@/components/admin/shell";
import { PageHeader } from "@/components/admin/ui";
import { ADMIN_PAGES, type AdminPageId } from "@/components/admin/nav";
import {
  CardBody,
  type CardBodyShape,
  StatValueSkeleton,
} from "@/components/skeletons/AdminCardSkeleton";
import { UsersListSkeleton } from "@/components/skeletons/AdminUsersSkeleton";
import { ListSkeleton } from "@/components/skeletons/ListSkeleton";
import { ReleasesPageSkeleton } from "@/components/skeletons/ReleasesSkeleton";
import { Skeleton, SkeletonScreen } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

/**
 * Admin loading states above the card level. Titles never wait: a card's
 * body waits as a `CardBody` shape (`AdminCardSkeleton.tsx`) under its real
 * title; the page-level `AdminSkeleton` (loading.tsx, the range's Suspense)
 * prints the page's real header and stands in for its cards with grey frames
 * of the same layout. Every grid declares one column below its breakpoint,
 * as every admin grid must.
 */

const StatFrames = ({ count }: { count: number }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    {Array.from({ length: count }, (_, i) => (
      <div
        key={i}
        className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5"
      >
        <span className="flex h-5 items-center">
          <Skeleton className="h-3 w-24" />
        </span>
        <StatValueSkeleton hint />
      </div>
    ))}
  </div>
);

/** A card frame whose title hasn't arrived either: the page-level stand-in. */
const CardFrame = ({
  shape,
  rows,
  className,
}: {
  shape: CardBodyShape;
  rows?: number;
  className?: string;
}) => (
  <div
    className={cn(
      "min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5",
      className,
    )}
  >
    <span className="flex h-5 items-center">
      <Skeleton className="h-3 w-32" />
    </span>
    <span className="mt-0.5 flex h-4 items-center">
      <Skeleton className="h-2.5 w-48 max-w-full" />
    </span>
    <div className="mt-4">
      <CardBody shape={shape} rows={rows} />
    </div>
  </div>
);

/** The date range bar while the URL is read: presets, then from/to/apply,
 * then the window's line. */
const RangeBarSkeleton = () => (
  <div aria-hidden className="mb-6 space-y-2">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <Skeleton className="h-[2.375rem] w-72 max-w-full rounded-field" />
      <div className="flex flex-wrap items-end gap-2">
        <Skeleton className="h-[3.25rem] w-36 rounded-field" />
        <Skeleton className="h-[3.25rem] w-36 rounded-field" />
        <Skeleton className="h-9 w-16 self-end rounded-field" />
      </div>
    </div>
    <span className="flex h-4 items-center">
      <Skeleton className="h-2.5 w-64 max-w-full" />
    </span>
  </div>
);

type Body =
  | "dashboard"
  | "errors"
  | "overview"
  | "list"
  | "users"
  | "heatmap"
  | "search"
  | "releases"
  | "messages"
  | "social";

/** The social desk's composer: its title, the page, language and channel
 * rows, the post box beside the two feed images. */
const ComposerFrame = () => (
  <div className="min-w-0">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="mt-2 h-3 w-96 max-w-full" />
    <div className="mt-4 space-y-5 rounded-card border border-ink-600 bg-ink-800 p-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[18rem_minmax(0,1fr)_12rem]">
        <Skeleton className="h-[4.25rem] rounded-field" />
        <Skeleton className="h-[4.25rem] rounded-field" />
        <Skeleton className="h-[4.25rem] rounded-field" />
      </div>
      <Skeleton className="h-[3.75rem] rounded-field" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <Skeleton className="h-80 rounded-field" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="aspect-[4/5] rounded-field" />
          <Skeleton className="aspect-[9/16] rounded-field" />
        </div>
      </div>
    </div>
  </div>
);

/** The messages desk: its line, the templates, then the messages. */
const MessagesFrame = () => (
  <div className="space-y-10">
    <Skeleton className="h-10 w-full rounded-field" />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-[4.5rem] rounded-card" />
      ))}
    </div>
    <div className="grid grid-cols-1 gap-3">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-card" />
      ))}
    </div>
  </div>
);

/**
 * An admin page, or the part of it under the header, while it loads. With
 * `page` (a loading.tsx) it prints that page's real header first, outside the
 * live region, since the titles are static and never wait; without it (the
 * page's own Suspense, under its header) only the rest. `range` adds the
 * date range bar's shape. The body follows what's coming: an analytics tab's
 * numbers and cards, the Errors tab (both projects' numbers, the switchable
 * trend, the issues table, then breakdowns), the overview, a list's table
 * (the users list has its own, with avatars and cards), the heatmap tab, the
 * search tab, the release board, the messages or the social desk's composer.
 */
export const AdminSkeleton = ({
  label,
  page,
  range = false,
  body = "dashboard",
}: {
  label: string;
  page?: AdminPageId;
  range?: boolean;
  body?: Body;
}) => (
  <>
    {page ? <PageHeader {...ADMIN_PAGES[page]} /> : null}
    <SkeletonScreen label={label}>
      {range ? <RangeBarSkeleton /> : null}
      <div aria-hidden className="space-y-6">
        {body === "list" ? <ListSkeleton /> : null}
        {body === "users" ? <UsersListSkeleton /> : null}
        {body === "releases" ? <ReleasesPageSkeleton /> : null}
        {body === "social" ? <ComposerFrame /> : null}
        {body === "messages" ? <MessagesFrame /> : null}
        {body === "dashboard" ? (
          <>
            <StatFrames count={4} />
            <CardFrame shape="trend" />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <CardFrame shape="bars" />
              <CardFrame shape="bars" />
            </div>
          </>
        ) : null}
        {body === "errors" ? (
          <>
            <StatFrames count={4} />
            <CardFrame shape="trend" />
            <CardFrame shape="table" />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <CardFrame shape="bars" />
              <CardFrame shape="bars" />
            </div>
          </>
        ) : null}
        {body === "search" ? (
          <>
            <StatFrames count={4} />
            <CardFrame shape="trend" />
            <CardFrame shape="table" rows={8} />
          </>
        ) : null}
        {body === "overview" ? (
          <>
            <StatFrames count={4} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <CardFrame shape="number" />
              <CardFrame shape="number" />
              <CardFrame shape="number" />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <CardFrame shape="area" />
              <CardFrame shape="area" />
            </div>
          </>
        ) : null}
        {body === "heatmap" ? (
          <>
            <Skeleton className="h-28 rounded-card" />
            <CardFrame shape="preview" />
          </>
        ) : null}
      </div>
    </SkeletonScreen>
  </>
);

/** The admin shell while the gate checks the session: the sidebar in grey
 * from `lg` up (logo and badge, the sections, the foot's toggle, search,
 * back to site and the admin), in the rail or expanded as the cookie says
 * (`SkeletonRailFrame`), the slim top bar below `lg`, then a page in the
 * same frame. Mirrors `AdminShell`, so the real one lands on top of it. */
export const AdminShellSkeleton = () => (
  <SkeletonScreen label="Loading admin…">
    <SkeletonRailFrame>
      <div
        aria-hidden
        className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col self-start overflow-hidden border-r border-ink-600/60 bg-ink-900 px-3 pb-4 lg:flex rail:w-[4.5rem]"
      >
        <div className="flex h-16 shrink-0 items-center gap-2 px-3 rail:px-[10px]">
          <Skeleton className="size-7 shrink-0 rounded-lg" />
          <Skeleton className="h-4 w-14 rail:hidden" />
          <Skeleton className="h-4 w-12 rail:hidden" />
        </div>
        <div className="flex-1 space-y-1 p-1">
          <Skeleton className="mb-2 ml-3 h-2.5 w-16 rail:invisible" />
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-9 rounded-lg" />
          ))}
          <Skeleton className="mt-5 mb-2 ml-3 h-2.5 w-16 rail:invisible" />
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-9 rounded-lg" />
          ))}
        </div>
        <div className="mt-3 space-y-1 border-t border-ink-700 pt-3">
          <Skeleton className="h-9 rounded-lg" />
          <Skeleton className="h-9 rounded-lg" />
          <Skeleton className="h-9 rounded-lg" />
          <Skeleton className="h-[3.25rem] rounded-lg" />
        </div>
      </div>
      <div
        aria-hidden
        className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-ink-600/60 bg-ink-900/80 px-3 lg:hidden"
      >
        <Skeleton className="m-1 size-7 shrink-0 rounded-lg" />
        <Skeleton className="h-4 w-40 min-w-0 flex-1 sm:flex-none" />
      </div>
      <div className="min-w-0 flex-1">
        <div className={ADMIN_PAGE_FRAME}>
          <div aria-hidden className="mb-8">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-7 w-48" />
            <Skeleton className="mt-2.5 h-3 w-96 max-w-full" />
          </div>
          <StatFrames count={4} />
        </div>
      </div>
    </SkeletonRailFrame>
  </SkeletonScreen>
);
