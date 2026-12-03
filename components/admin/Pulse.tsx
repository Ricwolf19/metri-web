import Link from "next/link";
import { Suspense } from "react";

import { InfoTitle } from "@/components/admin/InfoTitle";
import { fmt } from "@/components/admin/ui";
import { StatValueSkeleton } from "@/components/skeletons/AdminCardSkeleton";
import { Skeleton } from "@/components/ui/Skeleton";
import type { ExplainerId } from "@/lib/analytics/explainers";
import type { SourceMode } from "@/lib/analytics/sources";
import { cn } from "@/lib/utils";

/** Where a pulse reads: Postgres or one of the upstreams. */
type Source = "db" | "posthog" | "ga" | "sentry";

const SOURCE_LABEL: Record<Source, string> = {
  db: "Postgres",
  posthog: "PostHog",
  ga: "GA4",
  sentry: "Sentry",
};

const PulseValue = async ({
  value,
  tone,
}: {
  value: Promise<number | null>;
  tone?: "flame";
}) => {
  const v = await value;
  return (
    <p
      className={cn(
        "mt-1 font-mono text-3xl font-bold",
        tone === "flame" && v ? "text-flame" : "text-ink-50",
      )}
    >
      {v === null ? "—" : fmt(v)}
    </p>
  );
};

/** A quiet line under the number, e.g. how it splits ("Web 4 · App 2"). */
const PulseHint = async ({ hint }: { hint: Promise<string | null> }) => {
  const text = await hint;
  return text ? <p className="mt-1 text-xs text-ink-400">{text}</p> : null;
};

const PulseHintSkeleton = () => (
  <span aria-hidden className="mt-1 flex h-4 items-center">
    <Skeleton className="h-2.5 w-28" />
  </span>
);

/** One headline number with where it comes from. The label, its ⓘ and the
 * source pill render at once; the number waits in its own grey shape. A
 * source that's `off` says "connect it" instead of a dash (and is never
 * read), so a blank is never mistaken for zero; a simulated one says so on
 * its pill. `hint` adds a quiet line under the number, in its own grey
 * shape until it lands. */
export const Pulse = ({
  label,
  info,
  value,
  hint,
  source,
  mode,
  href,
  tone,
}: {
  label: string;
  info: ExplainerId;
  value: Promise<number | null>;
  hint?: Promise<string | null>;
  source: Source;
  mode: SourceMode;
  href?: string;
  tone?: "flame";
}) => (
  <div className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5">
    <InfoTitle
      as="p"
      title={label}
      info={info}
      className="min-w-0 text-sm text-ink-400"
    />
    {/* The number, and beside it one short pill, never wrapped: the source,
        and a flame dot when the number is simulated (the note above the strip
        says which). Under the label, so the label and its ⓘ get the width. */}
    <div className="flex items-end justify-between gap-2">
      {mode === "off" ? (
        <p className="mt-1 font-mono text-3xl font-bold text-ink-50">
          {href ? (
            <Link
              href={href}
              className="text-base font-medium text-ink-300 underline-offset-4 hover:underline"
            >
              Connect
            </Link>
          ) : (
            "—"
          )}
        </p>
      ) : (
        <Suspense fallback={<StatValueSkeleton />}>
          <PulseValue value={value} tone={tone} />
        </Suspense>
      )}
      <span
        title={mode === "simulated" ? "Simulated data" : undefined}
        className={cn(
          "mb-1.5 inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[10px] tracking-wide whitespace-nowrap uppercase",
          mode === "live"
            ? "border-ink-600 text-ink-400"
            : "border-flame/40 text-flame",
        )}
      >
        {mode === "simulated" ? (
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-flame" />
        ) : null}
        {SOURCE_LABEL[source]}
        {mode === "simulated" ? (
          <span className="sr-only"> (simulated)</span>
        ) : null}
      </span>
    </div>
    {hint && mode !== "off" ? (
      <Suspense fallback={<PulseHintSkeleton />}>
        <PulseHint hint={hint} />
      </Suspense>
    ) : null}
  </div>
);
