import {
  MissingProjects,
  NoIssues,
  ProjectTag,
  unavailableProject,
} from "@/components/admin/analytics/SentryProject";
import { BarList } from "@/components/admin/charts/BarList";
import { TrendTabs, type TrendView } from "@/components/admin/charts/TrendTabs";
import { SourceCard, SourceNotice } from "@/components/admin/SourceCard";
import { StatGrid, type StatSpec } from "@/components/admin/StatGrid";
import { fmt, Section } from "@/components/admin/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  type ByProject,
  missingProjects,
  PROJECT_LABEL,
  SENTRY_PROJECTS,
  type SentryIssue,
  type SentryProject,
  sumSeries,
} from "@/lib/analytics/errors";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { formatInstant } from "@/lib/analytics/format";
import type { AnalyticsWindow } from "@/lib/analytics/range";
import {
  getSentryBreakdown,
  getSentryDailyAll,
  getSentryErrorTotals,
  getTopSentryIssuesAll,
  type SentryBreakdownId,
  type SentryErrorTotals,
  sentryProjectSlug,
} from "@/lib/analytics/sentry";
import { sourceMode } from "@/lib/analytics/sources";

/** Each project's two headline numbers. */
const TOTALS: Record<
  SentryProject,
  { last24h: ExplainerId; last14d: ExplainerId }
> = {
  web: { last24h: "errors.last24h", last14d: "errors.last14d" },
  app: { last24h: "errors.app.last24h", last14d: "errors.app.last14d" },
};

const totalsStats = (project: SentryProject): StatSpec<SentryErrorTotals>[] => [
  {
    label: `${PROJECT_LABEL[project]} errors · 24 hours`,
    info: TOTALS[project].last24h,
    value: (t) => t.last24h,
  },
  {
    label: `${PROJECT_LABEL[project]} errors · 14 days`,
    info: TOTALS[project].last14d,
    value: (t) => t.last14d,
    hint: (t) => `About ${fmt(Math.round(t.last14d / 14))} a day`,
  },
];

/** Where each project's errors cluster. The site has routes and browsers;
 * the app has versions, phones and crashes. */
const SECTIONS: Record<
  SentryProject,
  {
    title: string;
    description: string;
    cards: {
      id: SentryBreakdownId;
      title: string;
      subtitle: string;
      info: ExplainerId;
    }[];
  }
> = {
  web: {
    title: "Where web errors cluster",
    description:
      "The website: by release, route, browser and operating system.",
    cards: [
      {
        id: "release",
        title: "By release",
        subtitle: "Web error events",
        info: "errors.release",
      },
      {
        id: "page",
        title: "By route",
        subtitle: "Web error events",
        info: "errors.page",
      },
      {
        id: "browser",
        title: "By browser",
        subtitle: "Web error events",
        info: "errors.browser",
      },
      {
        id: "os",
        title: "By operating system",
        subtitle: "Web error events",
        info: "errors.os",
      },
    ],
  },
  app: {
    title: "Where app errors cluster",
    description:
      "The mobile app: by app version, system version, device and level, where fatal is a crash.",
    cards: [
      {
        id: "release",
        title: "By app version",
        subtitle: "App error events · version (build)",
        info: "errors.app.release",
      },
      {
        id: "osVersion",
        title: "By system version",
        subtitle: "App error events",
        info: "errors.app.os",
      },
      {
        id: "device",
        title: "By device",
        subtitle: "App error events · device model",
        info: "errors.app.device",
      },
      {
        id: "level",
        title: "By level",
        subtitle: "App error events · fatal is a crash",
        info: "errors.app.level",
      },
    ],
  },
};

/** Errors draw in the flame token. */
const ERROR = "rgb(var(--flame))";

type Daily = { date: string; value: number }[];

/** One tab per project that answered, and Both first when they both did. */
const dailyViews = (d: ByProject<Daily>): TrendView[] => {
  const views = SENTRY_PROJECTS.flatMap((p) => {
    const points = d[p];
    return points
      ? [{ id: p, label: PROJECT_LABEL[p], points, color: ERROR }]
      : [];
  });
  return d.web && d.app
    ? [
        {
          id: "both",
          label: "Both",
          points: sumSeries(d.web, d.app),
          color: ERROR,
        },
        ...views,
      ]
    : views;
};

const noDailyErrors = (d: ByProject<Daily>) =>
  missingProjects(d).length === 0 &&
  SENTRY_PROJECTS.every((p) => d[p]?.every((point) => point.value === 0));

const IssuesTable = ({ issues }: { issues: SentryIssue[] }) => (
  <Table frameClassName="my-0">
    <TableHeader>
      <TableRow>
        <TableHead>Issue</TableHead>
        <TableHead className="text-right">Events</TableHead>
        <TableHead className="text-right">Users</TableHead>
        <TableHead>Last seen</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {issues.map((i) => (
        <TableRow key={i.id}>
          <TableCell className="max-w-md">
            {i.permalink ? (
              <a
                href={i.permalink}
                target="_blank"
                rel="noreferrer noopener"
                className="block truncate font-medium text-ink-100 hover:text-brand"
              >
                {i.title}
              </a>
            ) : (
              <span className="block truncate font-medium text-ink-100">
                {i.title}
              </span>
            )}
            <span className="mt-0.5 flex min-w-0 items-center gap-2">
              <ProjectTag project={i.project} />
              <span className="min-w-0 truncate font-mono text-[11px] text-ink-500">
                {[i.shortId, i.level, i.culprit].filter(Boolean).join(" · ")}
              </span>
            </span>
          </TableCell>
          <TableCell className="text-right font-mono text-flame">
            {fmt(i.count)}
          </TableCell>
          <TableCell className="text-right font-mono">{fmt(i.users)}</TableCell>
          <TableCell className="text-xs whitespace-nowrap">
            {formatInstant(i.lastSeen, true)}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

/** A titled group of one project's cards, naming its Sentry slug. */
const ProjectSection = ({
  project,
  children,
}: {
  project: SentryProject;
  children: React.ReactNode;
}) => (
  <Section
    title={SECTIONS[project].title}
    description={
      <>
        {SECTIONS[project].description} Sentry project{" "}
        <span className="font-mono text-ink-300">
          {sentryProjectSlug(project)}
        </span>
        .
      </>
    }
  >
    {children}
  </Section>
);

/**
 * Sentry: what breaks, on the website and in the mobile app (two Sentry
 * projects, one token). Each project's 24-hour and 14-day volume whatever the
 * window (the numbers worth a daily glance), then errors per day with a Both /
 * Web / App switch, the unresolved issues of both in one list (each row says
 * which), and where each project's errors cluster. The site and the app break
 * along different lines (routes and browsers; versions, phones and crashes),
 * so the breakdowns are one labelled section per project. Sentry is read for
 * the last 90 days at most.
 *
 * Every project degrades on its own: a token that can't read the app leaves
 * the web's cards whole and says so on the app's.
 *
 * Not async: every read starts here and is awaited inside its own card, so
 * labels and titles are on screen while the numbers load. The page keys the
 * panel by its window, so a new range shows the loaders again.
 */
export const ErrorsPanel = ({
  window,
  today,
}: {
  window: AnalyticsWindow;
  today: string;
}) => {
  if (sourceMode("sentry") === "off") return <SourceNotice source="sentry" />;

  return (
    <div className="space-y-6">
      <SourceNotice source="sentry" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {SENTRY_PROJECTS.map((p) => (
          <StatGrid
            key={p}
            data={getSentryErrorTotals(p)}
            className="sm:grid-cols-2"
            failed={unavailableProject(p)}
            stats={totalsStats(p)}
          />
        ))}
      </div>

      <SourceCard
        source="sentry"
        data={getSentryDailyAll(window, today)}
        title="Errors per day"
        subtitle="Accepted error events · both projects, or the web or the app alone"
        info="errors.daily"
        skeleton="trend"
        empty="No errors in this range."
        isEmpty={noDailyErrors}
      >
        {(d) => (
          <>
            <TrendTabs views={dailyViews(d)} />
            <MissingProjects missing={missingProjects(d)} />
          </>
        )}
      </SourceCard>

      <SourceCard
        source="sentry"
        data={getTopSentryIssuesAll(window, today)}
        title="Unresolved issues"
        subtitle="Web and app, seen in this range, most events first · open one in Sentry"
        info="errors.issues"
        skeleton="table"
        empty="No unresolved issue in this range. Good."
        isEmpty={(d) => d.issues.length === 0 && d.missing.length === 0}
      >
        {(d) => (
          <>
            {d.issues.length > 0 ? (
              <IssuesTable issues={d.issues} />
            ) : (
              <NoIssues missing={d.missing} when="in this range" />
            )}
            <MissingProjects missing={d.missing} />
          </>
        )}
      </SourceCard>

      {SENTRY_PROJECTS.map((p) => (
        <ProjectSection key={p} project={p}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {SECTIONS[p].cards.map((card) => (
              <SourceCard
                key={card.id}
                source="sentry"
                data={getSentryBreakdown(p, card.id, window, today)}
                title={card.title}
                subtitle={card.subtitle}
                rows={8}
                info={card.info}
                empty="No errors in this range."
                unavailable={unavailableProject(p)}
              >
                {(rows) => (
                  <BarList items={rows.map((r) => ({ ...r, color: ERROR }))} />
                )}
              </SourceCard>
            ))}
          </div>
        </ProjectSection>
      ))}
    </div>
  );
};
