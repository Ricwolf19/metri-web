import { BarList } from "@/components/admin/charts/BarList";
import { TrendTabs } from "@/components/admin/charts/TrendTabs";
import { SourceCard, SourceNotice } from "@/components/admin/SourceCard";
import { StatGrid } from "@/components/admin/StatGrid";
import { fmt } from "@/components/admin/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SentryIssue } from "@/lib/analytics/errors";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { formatInstant } from "@/lib/analytics/format";
import type { AnalyticsWindow } from "@/lib/analytics/range";
import {
  getSentryBreakdown,
  getSentryDaily,
  getSentryErrorTotals,
  getTopSentryIssues,
  type SentryBreakdownId,
} from "@/lib/analytics/sentry";
import { sourceMode } from "@/lib/analytics/sources";

const BREAKDOWN_CARDS: {
  id: SentryBreakdownId;
  title: string;
  info: ExplainerId;
}[] = [
  { id: "release", title: "By release", info: "errors.release" },
  { id: "page", title: "By route", info: "errors.page" },
  { id: "browser", title: "By browser", info: "errors.browser" },
  { id: "os", title: "By operating system", info: "errors.os" },
];

/** Errors draw in the flame token. */
const ERROR = "rgb(var(--flame))";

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
            <span className="block truncate font-mono text-[11px] text-ink-500">
              {[i.shortId, i.level, i.culprit].filter(Boolean).join(" · ")}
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

/**
 * Sentry: what breaks. The 24-hour and 14-day volume whatever the window
 * (the two numbers worth a daily glance), then errors per day, the unresolved
 * issues behind them and where they cluster. Sentry is read for the last 90
 * days at most.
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
      <StatGrid
        data={getSentryErrorTotals()}
        className="sm:grid-cols-2"
        failed="Sentry didn't answer. Try again in a minute."
        stats={[
          {
            label: "Errors · 24 hours",
            info: "errors.last24h",
            value: (t) => t.last24h,
          },
          {
            label: "Errors · 14 days",
            info: "errors.last14d",
            value: (t) => t.last14d,
            hint: (t) => `About ${fmt(Math.round(t.last14d / 14))} a day`,
          },
        ]}
      />

      <SourceCard
        source="sentry"
        data={getSentryDaily(window, today)}
        title="Errors per day"
        subtitle="Accepted error events"
        info="errors.daily"
        skeleton="line"
        empty="No errors in this range."
        isEmpty={(d) => d.every((p) => p.value === 0)}
      >
        {(d) => (
          <TrendTabs
            views={[{ id: "errors", label: "Errors", points: d, color: ERROR }]}
          />
        )}
      </SourceCard>

      <SourceCard
        source="sentry"
        data={getTopSentryIssues(window, today)}
        title="Unresolved issues"
        subtitle="Seen in this range, most events first · open one in Sentry"
        info="errors.issues"
        skeleton="table"
        empty="No unresolved issue in this range. Good."
      >
        {(list) => <IssuesTable issues={list} />}
      </SourceCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {BREAKDOWN_CARDS.map((card) => (
          <SourceCard
            key={card.id}
            source="sentry"
            data={getSentryBreakdown(card.id, window, today)}
            title={card.title}
            subtitle="Error events"
            rows={8}
            info={card.info}
            empty="No errors in this range."
          >
            {(rows) => (
              <BarList items={rows.map((r) => ({ ...r, color: ERROR }))} />
            )}
          </SourceCard>
        ))}
      </div>
    </div>
  );
};
