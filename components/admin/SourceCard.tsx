import { Suspense } from "react";

import { Await, Card, Placeholder } from "@/components/admin/ui";
import {
  CardBody,
  type CardBodyShape,
} from "@/components/skeletons/AdminCardSkeleton";
import type { ExplainerId } from "@/lib/analytics/explainers";
import {
  type AnalyticsSource,
  SOURCES,
  sourceMode,
} from "@/lib/analytics/sources";

const isEmptyList = (data: unknown) => Array.isArray(data) && data.length === 0;

/**
 * A dashboard card fed by one upstream. Its frame (title, ⓘ, subtitle, the
 * "Simulated" badge) renders at once; only the body waits for `data`, as the
 * `skeleton` shape (or a `fallback` of the caller's), so a slow source never
 * holds a title back. It owns the ways a card can be without real content,
 * so no panel repeats them: the source isn't connected (says which keys to
 * set, and nothing is awaited), it didn't answer (`data` resolves to null),
 * or it answered with nothing in the range. Otherwise `children` renders the
 * data. `lead` sits between the subtitle and the body and never waits on its
 * own (a `StatGrid` whose numbers have their own grey shapes).
 *
 * A new window must show the loader, not the old range's numbers: panels are
 * keyed by `windowKey`, so every card's boundary is new when the range moves.
 */
export const SourceCard = <T,>({
  source,
  data,
  title,
  subtitle,
  info,
  className,
  skeleton = "bars",
  rows,
  fallback,
  lead,
  empty = "Nothing in this range yet.",
  isEmpty = isEmptyList,
  unavailable,
  children,
}: {
  source: AnalyticsSource;
  data: Promise<T | null>;
  title: string;
  subtitle?: string;
  info: ExplainerId;
  className?: string;
  /** What the body looks like while it loads. */
  skeleton?: CardBodyShape;
  /** Lines in a list or table skeleton. */
  rows?: number;
  /** A body skeleton of the caller's, instead of a `skeleton` shape. */
  fallback?: React.ReactNode;
  lead?: React.ReactNode;
  empty?: string;
  isEmpty?: (data: T) => boolean;
  /** What a `null` answer says, when the card knows more than "the source
   * didn't answer" (one Sentry project of two, say). */
  unavailable?: string;
  children: (data: T) => React.ReactNode;
}) => {
  const mode = sourceMode(source);
  return (
    <Card
      title={title}
      subtitle={subtitle}
      info={info}
      className={className}
      aside={mode === "simulated" ? <SimulatedBadge /> : null}
    >
      {mode === "off" ? (
        <ConnectHint source={source} />
      ) : (
        <div className="space-y-5">
          {lead}
          <Suspense
            fallback={fallback ?? <CardBody shape={skeleton} rows={rows} />}
          >
            <Await data={data}>
              {(d) =>
                d === null ? (
                  <Placeholder>
                    {unavailable ?? (
                      <>
                        {SOURCES[source].label} didn&apos;t answer. The keys are
                        set; it may be rate limiting or down, so try again in a
                        minute.
                      </>
                    )}
                  </Placeholder>
                ) : isEmpty(d) ? (
                  <Placeholder>{empty}</Placeholder>
                ) : (
                  children(d)
                )
              }
            </Await>
          </Suspense>
        </div>
      )}
    </Card>
  );
};

/** "Connect PostHog: set …", for a card or a whole section. */
export const ConnectHint = ({ source }: { source: AnalyticsSource }) => (
  <Placeholder>
    Connect {SOURCES[source].label}. {SOURCES[source].setup}
  </Placeholder>
);

/** Marks numbers a dev server made up, so they're never read as real. */
export const SimulatedBadge = () => (
  <span className="shrink-0 rounded-full border border-flame/40 px-2 py-0.5 font-mono text-[10px] tracking-wide whitespace-nowrap text-flame uppercase">
    Simulated
  </span>
);

/**
 * The top of a dashboard tab: one connect card when its source is off (the
 * tab renders nothing else), a notice when it's simulated, nothing when live.
 */
export const SourceNotice = ({ source }: { source: AnalyticsSource }) => {
  const mode = sourceMode(source);
  if (mode === "live") return null;
  if (mode === "off")
    return (
      <Card title={SOURCES[source].label}>
        <ConnectHint source={source} />
      </Card>
    );
  return (
    <div
      role="note"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-card border border-flame/30 bg-flame/5 px-4 py-3 text-sm text-ink-200"
    >
      <SimulatedBadge />
      <span>
        Made-up {SOURCES[source].label} data: this dev server has no keys for
        it. Deployed builds never simulate. {SOURCES[source].setup}
      </span>
    </div>
  );
};
