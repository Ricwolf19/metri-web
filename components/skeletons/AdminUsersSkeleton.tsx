import { Panel, Section } from "@/components/admin/ui";
import { USER_SECTIONS } from "@/components/admin/users/sections";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

/**
 * `/admin/users` and `/admin/users/[id]` while they load, in their own
 * shapes. The list: its toolbar, then the table from `lg` up (avatar and two
 * lines, pills, two-line dates, a signal chip; clipped on the right like the
 * real one, which scrolls) and the cards below it, as listkit swaps them.
 * A user's page: the identity panel, then the sections under their real
 * titles. Hidden from screen readers: the surrounding `SkeletonScreen` says
 * what is loading.
 */

const Lines = ({ widths }: { widths: [string, string] }) => (
  <span className="flex min-w-0 flex-col gap-1.5">
    <Skeleton className={cn("h-3", widths[0])} />
    <Skeleton className={cn("h-2.5", widths[1])} />
  </span>
);

const Pill = ({ className = "w-14" }: { className?: string }) => (
  <Skeleton className={cn("h-[1.125rem] rounded-full", className)} />
);

/** One table row, its cells as wide as the real columns. */
const RowSkeleton = () => (
  <div className="flex items-center border-b border-ink-700 last:border-0">
    <span className="flex w-64 shrink-0 items-center gap-3 px-4 py-3">
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <Lines widths={["w-28", "w-36"]} />
    </span>
    <span className="flex w-36 shrink-0 gap-1 px-4">
      <Pill className="w-12" />
      <Pill />
    </span>
    <span className="w-26 shrink-0 px-4">
      <Skeleton className="h-3 w-16" />
    </span>
    <span className="w-42 shrink-0 px-4">
      <Lines widths={["w-24", "w-28"]} />
    </span>
    <span className="w-38 shrink-0 px-4">
      <Lines widths={["w-16", "w-24"]} />
    </span>
    <span className="w-44 shrink-0 px-4">
      <Skeleton className="h-3 w-32" />
    </span>
    <span className="w-52 shrink-0 px-4">
      <Pill className="w-32" />
    </span>
  </div>
);

const CardSkeleton = () => (
  <div className="flex min-w-0 flex-col gap-4 rounded-card border border-ink-600 bg-ink-800 p-4">
    <span className="flex items-center gap-3">
      <Skeleton className="size-9 shrink-0 rounded-full" />
      <Lines widths={["w-32", "w-44"]} />
    </span>
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 min-[22rem]:grid-cols-2">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="flex flex-col gap-1.5">
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="h-3 w-24" />
        </span>
      ))}
      <span className="flex flex-col gap-1.5 min-[22rem]:col-span-2">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-3 w-40" />
      </span>
    </div>
    <div className="flex items-center justify-between border-t border-ink-700 pt-3">
      <Skeleton className="h-9 w-20 rounded-field" />
      <Skeleton className="h-9 w-28 rounded-field" />
    </div>
  </div>
);

/** The users list's first page on its way. */
export const UsersListSkeleton = ({ rows = 8 }: { rows?: number }) => (
  <div aria-hidden>
    <div className="flex flex-wrap items-center gap-2">
      <Skeleton className="h-10 w-full rounded-field sm:w-72" />
      <Skeleton className="h-10 w-28 rounded-field" />
      <Skeleton className="h-10 w-28 rounded-field" />
      <Skeleton className="h-10 w-24 rounded-field" />
    </div>
    <div className="mt-3 flex gap-2 overflow-hidden">
      {["w-16", "w-28", "w-32", "w-20", "w-28"].map((w, i) => (
        <Skeleton key={i} className={cn("h-8 shrink-0 rounded-full", w)} />
      ))}
    </div>
    <div className="mt-4 hidden overflow-hidden rounded-card border border-ink-600 bg-ink-800 lg:block">
      <div className="flex h-10 items-center gap-4 border-b border-ink-600 bg-ink-850 px-4">
        {["w-10", "w-14", "w-10", "w-12", "w-16", "w-14"].map((w, i) => (
          <Skeleton key={i} className={cn("h-2.5 shrink-0", w)} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <RowSkeleton key={i} />
      ))}
    </div>
    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
      {Array.from({ length: 4 }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  </div>
);

// ── A user's page ───────────────────────────────────────────────────────

const FactSkeleton = ({ wide = false }: { wide?: boolean }) => (
  <span
    className={cn("flex flex-col gap-2", wide && "sm:col-span-2 lg:col-span-3")}
  >
    <Skeleton className="h-2.5 w-20" />
    <Skeleton className={cn("h-3 max-w-full", wide ? "w-48" : "w-32")} />
  </span>
);

/** `/admin/users/[id]` under its header while the read is on its way. */
export const UserDetailSkeleton = () => (
  <div aria-hidden className="space-y-10">
    <Panel>
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <span className="flex min-w-0 flex-col gap-2">
          <Skeleton className="h-5 w-44 max-w-full" />
          <Skeleton className="h-3 w-56 max-w-full" />
          <Skeleton className="h-2.5 w-40 max-w-full" />
        </span>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-ink-700 pt-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <FactSkeleton key={i} />
        ))}
        <FactSkeleton wide />
      </div>
    </Panel>
    <Section {...USER_SECTIONS.signals}>
      <Panel>
        <Skeleton className="h-3 w-64 max-w-full" />
      </Panel>
    </Section>
    <Section {...USER_SECTIONS.activity}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Panel key={i} className="p-4">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-2.5 h-6 w-14" />
            <Skeleton className="mt-2 h-2.5 w-32" />
          </Panel>
        ))}
      </div>
    </Section>
    <Section {...USER_SECTIONS.sessions}>
      <Panel className="overflow-hidden">
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            className="flex items-center gap-6 border-b border-ink-700 py-3 last:border-0"
          >
            <Pill className="w-20 shrink-0" />
            <Skeleton className="h-3 w-24 shrink-0" />
            <Skeleton className="h-3 w-32 shrink-0" />
            <Skeleton className="h-3 w-20 shrink-0" />
            <Skeleton className="h-3 w-72 shrink-0" />
          </div>
        ))}
      </Panel>
    </Section>
  </div>
);
