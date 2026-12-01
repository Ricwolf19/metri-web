import { Suspense } from "react";

import { InfoTitle } from "@/components/admin/InfoTitle";
import { Placeholder } from "@/components/admin/ui";
import { StatValueSkeleton } from "@/components/skeletons/AdminCardSkeleton";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { formatMetric, type MetricFormat } from "@/lib/analytics/format";
import { cn } from "@/lib/utils";

const StatFrame = ({
  label,
  info,
  children,
}: {
  label: string;
  info?: ExplainerId;
  children: React.ReactNode;
}) => (
  <div className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5">
    <InfoTitle
      as="p"
      title={label}
      info={info}
      className="text-sm text-ink-400"
    />
    {children}
  </div>
);

const StatNumber = ({
  value,
  format,
  hint,
}: {
  value: number | null;
  format?: MetricFormat;
  hint?: string;
}) => (
  <>
    <p className="mt-1 font-mono text-3xl font-bold text-ink-50">
      {value === null ? "—" : formatMetric(value, format)}
    </p>
    {hint ? <p className="mt-1 text-xs text-ink-400">{hint}</p> : null}
  </>
);

/** One headline number of a `StatGrid`: a label (with its ⓘ) over a large
 * monospaced number, and an optional quiet line under it. A `null` value
 * renders an em-dash, so a silent source degrades cleanly. */
export type StatSpec<T> = {
  label: string;
  info: ExplainerId;
  value: (data: T) => number | null;
  format?: MetricFormat;
  /** A fixed line, or one computed from the data. */
  hint?: string | ((data: T) => string | undefined);
};

const StatValue = async <T,>({
  data,
  spec,
}: {
  data: Promise<T | null>;
  spec: StatSpec<T>;
}) => {
  const d = await data;
  const hint =
    typeof spec.hint === "function"
      ? d === null
        ? undefined
        : spec.hint(d)
      : spec.hint;
  return (
    <StatNumber
      value={d === null ? null : spec.value(d)}
      format={spec.format}
      hint={hint}
    />
  );
};

const Silent = async ({
  data,
  children,
}: {
  data: Promise<unknown>;
  children: React.ReactNode;
}) => ((await data) === null ? children : null);

/**
 * A row of headline numbers fed by one read. Labels and their ⓘ render at
 * once; each number waits in its own grey shape. When the read fails every
 * number is a dash and `failed` (if given) says why under the grid.
 */
export const StatGrid = <T,>({
  data,
  stats,
  className = "sm:grid-cols-2 lg:grid-cols-4",
  failed,
}: {
  data: Promise<T | null>;
  stats: StatSpec<T>[];
  /** Columns from `sm` up; below it the grid is always one column. */
  className?: string;
  failed?: string;
}) => (
  <div className="space-y-2">
    <div className={cn("grid grid-cols-1 gap-4", className)}>
      {stats.map((spec) => (
        <StatFrame key={spec.label} label={spec.label} info={spec.info}>
          <Suspense fallback={<StatValueSkeleton hint={Boolean(spec.hint)} />}>
            <StatValue data={data} spec={spec} />
          </Suspense>
        </StatFrame>
      ))}
    </div>
    {failed ? (
      <Suspense fallback={null}>
        <Silent data={data}>
          <Placeholder>{failed}</Placeholder>
        </Silent>
      </Suspense>
    ) : null}
  </div>
);
