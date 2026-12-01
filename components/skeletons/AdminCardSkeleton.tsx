import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";

/**
 * The part of an admin card that waits: a card's title, subtitle and ⓘ are
 * static, so `Card`/`SourceCard` draw them at once and only the body waits,
 * as one of these shapes. Each is the height of what it stands for, so
 * nothing jumps when the data lands. Kept apart from `AdminSkeleton` (which
 * prints real page headers) so the admin cards (`SourceCard`, `StatGrid`)
 * can use them without an import cycle.
 */

export type CardBodyShape =
  | "trend"
  | "line"
  | "area"
  | "bars"
  | "bars-hint"
  | "funnel"
  | "table"
  | "calendar"
  | "hours"
  | "number"
  | "issues"
  | "coverage"
  | "preview";

const Rows = ({
  count,
  className,
  children,
}: {
  count: number;
  className?: string;
  children: (i: number) => React.ReactNode;
}) => (
  <div className={className}>
    {Array.from({ length: count }, (_, i) => children(i))}
  </div>
);

/** A chart's figure while it loads: a series switch (`trend`), its total,
 * the 9rem line and the axis line under it. `line` is the same without the
 * switch, `area` the bare chart. */
const Trend = ({ tabs }: { tabs: boolean }) => (
  <div className="space-y-3">
    {tabs ? <Skeleton className="h-[2.625rem] w-56 rounded-field" /> : null}
    <span className="flex h-8 items-center">
      <Skeleton className="h-6 w-32" />
    </span>
    <Skeleton className="h-36 rounded-lg" />
    <span className="flex h-4 items-center justify-between">
      <Skeleton className="h-2.5 w-12" />
      <Skeleton className="h-2.5 w-12" />
    </span>
  </div>
);

/** `BarList` rows: the label (and, with `hint`, its quiet line) beside the
 * track and the value. */
const Bars = ({ rows, hint }: { rows: number; hint: boolean }) => (
  <Rows count={rows} className="space-y-2.5">
    {(i) => (
      <div key={i} className="flex items-center gap-3">
        <span
          className={cn(
            "flex w-32 shrink-0 flex-col sm:w-40",
            hint ? "gap-1.5 py-0.5" : "h-4 justify-center",
          )}
        >
          <Skeleton className="h-3 w-3/4" />
          {hint ? <Skeleton className="h-2 w-1/2" /> : null}
        </span>
        <Skeleton className="h-2.5 flex-1 rounded-full" />
        <Skeleton className="h-3 w-10 shrink-0" />
      </div>
    )}
  </Rows>
);

/** `FunnelChart` steps: a label line over a 1.5rem bar. */
const Funnel = ({ rows }: { rows: number }) => (
  <Rows count={rows} className="space-y-2.5">
    {(i) => (
      <div key={i}>
        <span className="mb-1 flex h-4 items-center justify-between">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-3 w-14" />
        </span>
        <Skeleton className="h-6 rounded-md" />
      </div>
    )}
  </Rows>
);

/** A data table: header row, then rows. */
const Table = ({ rows }: { rows: number }) => (
  <div className="overflow-hidden rounded-card border border-ink-600">
    <div className="flex h-9 items-center gap-6 border-b border-ink-600 bg-ink-850 px-4">
      <Skeleton className="h-2.5 w-20" />
      <Skeleton className="ml-auto h-2.5 w-12" />
      <Skeleton className="h-2.5 w-12" />
      <Skeleton className="hidden h-2.5 w-12 sm:block" />
    </div>
    <Rows count={rows} className="divide-y divide-ink-700">
      {(i) => (
        <div key={i} className="flex h-10 items-center gap-6 px-4">
          <Skeleton className="h-3 w-2/5" />
          <Skeleton className="ml-auto h-3 w-10" />
          <Skeleton className="h-3 w-10" />
          <Skeleton className="hidden h-3 w-10 sm:block" />
        </div>
      )}
    </Rows>
  </div>
);

/** Top issues on the overview: a title and culprit line, the count. */
const Issues = ({ rows }: { rows: number }) => (
  <Rows count={rows} className="space-y-2.5">
    {(i) => (
      <div key={i} className="flex items-start gap-3">
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 py-0.5">
          <Skeleton className="h-3 w-4/5" />
          <Skeleton className="h-2.5 w-1/2" />
        </span>
        <Skeleton className="mt-0.5 h-3 w-8" />
      </div>
    )}
  </Rows>
);

/** Index coverage: one closed group per state (the card captions it with
 * what is happening, in the indexed line's place). */
const Coverage = ({ rows }: { rows: number }) => (
  <Rows count={rows} className="space-y-2">
    {(i) => (
      <div
        key={i}
        className="flex h-[2.625rem] items-center justify-between gap-3 rounded-lg border border-ink-700 px-3"
      >
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-8" />
      </div>
    )}
  </Rows>
);

/** Each shape's figure, given the lines a list or table draws. A record, so
 * a new `CardBodyShape` can't be added without its figure. */
const SHAPES: Record<CardBodyShape, (rows: number) => React.ReactNode> = {
  trend: () => <Trend tabs />,
  line: () => <Trend tabs={false} />,
  area: () => <Skeleton className="h-36 rounded-lg" />,
  bars: (rows) => <Bars rows={rows} hint={false} />,
  "bars-hint": (rows) => <Bars rows={rows} hint />,
  funnel: (rows) => <Funnel rows={rows} />,
  table: (rows) => <Table rows={rows} />,
  calendar: () => <Skeleton className="h-[8.125rem] rounded-md" />,
  hours: () => <Skeleton className="h-[8.875rem] rounded-md" />,
  number: () => (
    <span className="flex h-9 items-center">
      <Skeleton className="h-7 w-20" />
    </span>
  ),
  issues: (rows) => <Issues rows={rows} />,
  coverage: (rows) => <Coverage rows={rows} />,
  preview: () => (
    <Skeleton className="mx-auto h-[36rem] w-full max-w-md rounded-lg" />
  ),
};

/**
 * A card's body while its data loads, by what is coming. Heights follow the
 * real figures: the 9rem chart, the 130 px calendar and 142 px hour grid,
 * `rows` lines of a list or table.
 */
export const CardBody = ({
  shape,
  rows = 5,
}: {
  shape: CardBodyShape;
  rows?: number;
}) => <div aria-hidden>{SHAPES[shape](rows)}</div>;

/** The heatmap tab's page map while it loads: the preview, then the
 * legend's two labels around its gradient. */
export const MapBodySkeleton = () => (
  <div className="space-y-5">
    <CardBody shape="preview" />
    <span aria-hidden className="flex h-4 items-center gap-3">
      <Skeleton className="h-2.5 w-16" />
      <Skeleton className="h-2 w-40 rounded-full" />
      <Skeleton className="h-2.5 w-16" />
    </span>
  </div>
);

/** GA4's "Right now" while it loads: the big number, then a few pages. */
export const RealtimeBodySkeleton = () => (
  <div className="space-y-4">
    <CardBody shape="number" />
    <CardBody shape="bars" rows={3} />
  </div>
);

/** A headline number's value (and its quiet line) while it loads; the label
 * above it is already on screen. */
export const StatValueSkeleton = ({ hint = false }: { hint?: boolean }) => (
  <span aria-hidden className="block">
    <span className="mt-1 flex h-9 items-center">
      <Skeleton className="h-7 w-20" />
    </span>
    {hint ? (
      <span className="mt-1 flex h-4 items-center">
        <Skeleton className="h-2.5 w-28" />
      </span>
    ) : null}
  </span>
);
