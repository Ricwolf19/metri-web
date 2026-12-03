import { connection } from "next/server";
import { Suspense } from "react";

import {
  MissingProjects,
  NoIssues,
  ProjectTag,
} from "@/components/admin/analytics/SentryProject";
import { AreaLine } from "@/components/admin/charts/AreaLine";
import { BarList } from "@/components/admin/charts/BarList";
import { CalendarHeatmap } from "@/components/admin/charts/CalendarHeatmap";
import { HourHeatmap } from "@/components/admin/charts/HourHeatmap";
import { Pulse } from "@/components/admin/Pulse";
import { SimulatedBadge, SourceCard } from "@/components/admin/SourceCard";
import { Await, Card, fmt, Placeholder } from "@/components/admin/ui";
import {
  CardBody,
  type CardBodyShape,
} from "@/components/skeletons/AdminCardSkeleton";
import {
  getActivityGrid,
  getBehaviorSummary,
  getBreakdown,
  getDailyActivity,
} from "@/lib/analytics/behavior";
import { type DbMetrics, getDbMetrics } from "@/lib/analytics/db-metrics";
import { perProject, sumProjects } from "@/lib/analytics/errors";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { getGaRealtime } from "@/lib/analytics/ga";
import {
  ANALYTICS_TIME_ZONE,
  ANALYTICS_ZONE_LABEL,
  lastDays,
  todayIn,
} from "@/lib/analytics/range";
import {
  getSentryErrorTotalsAll,
  getTopSentryIssuesAll,
} from "@/lib/analytics/sentry";
import { SOURCES, sourceMode } from "@/lib/analytics/sources";
import { requireAdmin } from "@/lib/auth/admin";

const CALENDAR_DAYS = 84;

/** The upstreams the pulse strip reads (Postgres is never simulated). */
const PULSE_SOURCES = ["posthog", "sentry", "ga"] as const;
const listFormat = new Intl.ListFormat("en", { type: "conjunction" });
const HOURLY_DAYS = 30;

/** A Postgres card: its frame at once, its body when the metrics land. */
const DbCard = ({
  title,
  subtitle,
  info,
  db,
  skeleton,
  rows,
  children,
}: {
  title: string;
  subtitle: string;
  info: ExplainerId;
  db: Promise<DbMetrics>;
  skeleton: CardBodyShape;
  /** Lines of a list skeleton. */
  rows?: number;
  children: (metrics: NonNullable<DbMetrics>) => React.ReactNode;
}) => (
  <Card title={title} subtitle={subtitle} info={info}>
    <Suspense fallback={<CardBody shape={skeleton} rows={rows} />}>
      <Await data={db}>
        {(m) =>
          m ? children(m) : <Placeholder>Database not configured.</Placeholder>
        }
      </Await>
    </Suspense>
  </Card>
);

const BigNumber = ({ value }: { value: number }) => (
  <p className="font-mono text-3xl font-bold text-ink-50">{fmt(value)}</p>
);

/**
 * The admin front page: a pulse strip with one number per source (so a
 * missing key shows up here, not three tabs deep), the first-party series,
 * when the site is used (calendar + weekday/hour heatmaps from PostHog), and
 * the top lists. Every upstream degrades on its own: a card never blanks the
 * page. Drilldowns live under /admin/analytics.
 *
 * Not async: every read starts here and is awaited inside its own card, so
 * the whole page's titles are on screen while the numbers load.
 */
export const Overview = () => {
  // Every window below runs to today, which is request-time data: no read
  // starts before the request is known, nor before the admin is checked (the
  // layout's gate doesn't run on a client navigation between admin pages).
  const ready = connection()
    .then(() => requireAdmin())
    .then(() => todayIn(ANALYTICS_TIME_ZONE, new Date()));
  const db = ready.then(() => getDbMetrics());
  const week = ready.then((t) => getBehaviorSummary(lastDays(7, t)));
  // Both Sentry projects, the website's and the app's.
  const sentryTotals = ready.then(() => getSentryErrorTotalsAll());
  const realtime = ready.then(() => getGaRealtime());

  const phMode = sourceMode("posthog");
  const sentryMode = sourceMode("sentry");
  const simulated = PULSE_SOURCES.filter((s) => sourceMode(s) === "simulated");

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        {simulated.length > 0 ? (
          <p
            role="note"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-400"
          >
            <SimulatedBadge />
            Made-up {listFormat.format(
              simulated.map((s) => SOURCES[s].label),
            )}{" "}
            numbers: this dev server has no keys for{" "}
            {simulated.length > 1 ? "them" : "it"}.
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Pulse
            label="Registered users"
            info="overview.users"
            value={db.then((m) => m?.totals.users ?? null)}
            source="db"
            mode="live"
          />
          <Pulse
            label="Pageviews · 7 days"
            info="overview.pageviews"
            value={week.then((s) => s?.pageviews ?? null)}
            source="posthog"
            mode={phMode}
            href="/admin/analytics"
          />
          <Pulse
            label="Errors · 24 hours"
            info="overview.errors"
            value={sentryTotals.then((t) =>
              t ? sumProjects(t, (p) => p.last24h) : null,
            )}
            hint={sentryTotals.then((t) =>
              t ? perProject(t, (p) => p.last24h, fmt) : null,
            )}
            source="sentry"
            mode={sentryMode}
            href="/admin/analytics/sentry"
            tone="flame"
          />
          <Pulse
            label="On the site right now"
            info="overview.realtime"
            value={realtime.then((r) => r?.activeUsers ?? null)}
            source="ga"
            mode={sourceMode("ga")}
            href="/admin/analytics/google"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DbCard
          title="Active sessions"
          subtitle="Signed-in sessions not yet expired"
          info="overview.activeSessions"
          db={db}
          skeleton="number"
        >
          {(m) => <BigNumber value={m.totals.activeSessions} />}
        </DbCard>
        <DbCard
          title="Saved calculations"
          subtitle="All time"
          info="overview.calculations"
          db={db}
          skeleton="number"
        >
          {(m) => <BigNumber value={m.totals.calculations} />}
        </DbCard>
        <DbCard
          title="Favorites"
          subtitle="Pinned calculators and guides, all accounts"
          info="overview.favorites"
          db={db}
          skeleton="number"
        >
          {(m) => <BigNumber value={m.totals.favorites} />}
        </DbCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DbCard
          title="Saved calculations"
          subtitle="Per UTC day · last 30 days"
          info="overview.calculationsPerDay"
          db={db}
          skeleton="area"
        >
          {(m) => (
            <AreaLine
              points={m.calcsPerDay}
              title="Saved calculations per day"
            />
          )}
        </DbCard>
        <DbCard
          title="Signups"
          subtitle="New users per UTC day · last 30 days"
          info="overview.signups"
          db={db}
          skeleton="area"
        >
          {(m) => (
            <AreaLine
              points={m.signupsPerDay}
              color="rgb(var(--info))"
              title="Signups per day"
            />
          )}
        </DbCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SourceCard
          source="posthog"
          data={ready.then((t) => getDailyActivity(lastDays(CALENDAR_DAYS, t)))}
          title="Traffic calendar"
          subtitle={`Pageviews per day · last ${CALENDAR_DAYS} days · PostHog`}
          info="overview.calendar"
          skeleton="calendar"
        >
          {(days) => <CalendarHeatmap days={days} title="Pageviews per day" />}
        </SourceCard>
        <SourceCard
          source="posthog"
          data={ready.then((t) => getActivityGrid(lastDays(HOURLY_DAYS, t)))}
          title="When people come"
          subtitle={`Pageviews by weekday and hour (${ANALYTICS_ZONE_LABEL}) · last ${HOURLY_DAYS} days · PostHog`}
          info="overview.hours"
          skeleton="hours"
        >
          {(cells) => (
            <HourHeatmap
              cells={cells}
              title="Pageviews by weekday and hour"
              zone={ANALYTICS_ZONE_LABEL}
            />
          )}
        </SourceCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <DbCard
          title="Top calculators"
          subtitle="By saved calculations · Postgres"
          info="overview.topCalculators"
          db={db}
          skeleton="bars"
          rows={6}
        >
          {(m) => (
            <BarList
              items={m.topCalculators.map((c) => ({
                label: c.name,
                value: c.value,
              }))}
            />
          )}
        </DbCard>
        <SourceCard
          source="posthog"
          data={ready.then((t) => getBreakdown("pages", lastDays(30, t)))}
          title="Top pages"
          subtitle="By pageviews · last 30 days · PostHog"
          info="overview.topPages"
          rows={6}
        >
          {(pages) => (
            <BarList
              items={pages
                .slice(0, 6)
                .map((p) => ({ label: p.label, value: p.value }))}
            />
          )}
        </SourceCard>
        <SourceCard
          source="sentry"
          data={ready.then((t) => getTopSentryIssuesAll(lastDays(14, t), t, 5))}
          title="Top issues"
          subtitle="Unresolved · last 14 days · web and app · Sentry"
          info="overview.topIssues"
          skeleton="issues"
          empty="No unresolved issues. Good."
          isEmpty={(d) => d.issues.length === 0 && d.missing.length === 0}
        >
          {({ issues, missing }) => (
            <>
              {issues.length === 0 ? (
                <NoIssues missing={missing} when="in the last 14 days" />
              ) : (
                <ul className="space-y-2.5">
                  {issues.map((i) => (
                    <li key={i.id} className="flex items-start gap-3">
                      <span className="min-w-0 flex-1">
                        <a
                          href={i.permalink ?? "/admin/analytics/sentry"}
                          target={i.permalink ? "_blank" : undefined}
                          rel="noreferrer noopener"
                          className="block truncate text-xs font-medium text-ink-100 hover:text-brand"
                        >
                          {i.title}
                        </a>
                        <span className="mt-0.5 flex min-w-0 items-center gap-2">
                          <ProjectTag project={i.project} />
                          <span className="min-w-0 truncate font-mono text-[11px] text-ink-500">
                            {i.culprit}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-flame">
                        {fmt(i.count)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <MissingProjects missing={missing} />
            </>
          )}
        </SourceCard>
      </div>
    </div>
  );
};
