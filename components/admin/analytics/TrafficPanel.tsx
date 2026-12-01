import { BarList } from "@/components/admin/charts/BarList";
import { TrendTabs } from "@/components/admin/charts/TrendTabs";
import { SourceCard, SourceNotice } from "@/components/admin/SourceCard";
import { StatGrid } from "@/components/admin/StatGrid";
import { fmt, Placeholder } from "@/components/admin/ui";
import { RealtimeBodySkeleton } from "@/components/skeletons/AdminCardSkeleton";
import type { ExplainerId } from "@/lib/analytics/explainers";
import {
  type GaBreakdownId,
  getGaBreakdown,
  getGaDaily,
  getGaRealtime,
  getGaSummary,
} from "@/lib/analytics/ga";
import type { AnalyticsWindow } from "@/lib/analytics/range";
import { sourceMode } from "@/lib/analytics/sources";

const BREAKDOWN_CARDS: {
  id: GaBreakdownId;
  title: string;
  subtitle: string;
  info: ExplainerId;
  /** Lines its skeleton draws: the reader's row limit. */
  rows: number;
}[] = [
  {
    id: "channels",
    title: "Channels",
    subtitle: "Sessions by default channel group",
    info: "traffic.channels",
    rows: 8,
  },
  {
    id: "sourceMedium",
    title: "Source / medium",
    subtitle: "Sessions",
    info: "traffic.sourceMedium",
    rows: 10,
  },
  {
    id: "landingPages",
    title: "Landing pages",
    subtitle: "Sessions by the page they started on",
    info: "traffic.landingPages",
    rows: 10,
  },
  {
    id: "pages",
    title: "Top pages",
    subtitle: "Pageviews",
    info: "traffic.pages",
    rows: 10,
  },
  {
    id: "countries",
    title: "Countries",
    subtitle: "Active users",
    info: "traffic.countries",
    rows: 10,
  },
  {
    id: "devices",
    title: "Devices",
    subtitle: "Active users",
    info: "traffic.devices",
    rows: 3,
  },
  {
    id: "browsers",
    title: "Browsers",
    subtitle: "Active users",
    info: "traffic.browsers",
    rows: 8,
  },
  {
    id: "newVsReturning",
    title: "New vs returning",
    subtitle: "Active users",
    info: "traffic.newVsReturning",
    rows: 2,
  },
];

/**
 * GA4: who arrives and from where. Headline numbers for the window, the
 * daily trend, who's on the site right now and every acquisition breakdown.
 * GA4 counts days in its property's own time zone.
 *
 * Not async: every read starts here and is awaited inside its own card, so
 * labels and titles are on screen while the numbers load. The page keys the
 * panel by its window, so a new range shows the loaders again.
 */
export const TrafficPanel = ({ window }: { window: AnalyticsWindow }) => {
  if (sourceMode("ga") === "off") return <SourceNotice source="ga" />;

  return (
    <div className="space-y-6">
      <SourceNotice source="ga" />
      <StatGrid
        data={getGaSummary(window)}
        className="sm:grid-cols-2 lg:grid-cols-3"
        failed="Google Analytics didn't answer. Try again in a minute."
        stats={[
          {
            label: "Active users",
            info: "traffic.activeUsers",
            value: (s) => s.activeUsers,
          },
          {
            label: "New users",
            info: "traffic.newUsers",
            value: (s) => s.newUsers,
          },
          {
            label: "Sessions",
            info: "traffic.sessions",
            value: (s) => s.sessions,
          },
          {
            label: "Pageviews",
            info: "traffic.pageviews",
            value: (s) => s.pageviews,
          },
          {
            label: "Engagement rate",
            info: "traffic.engagementRate",
            value: (s) => s.engagementRate,
            format: "percent",
            hint: "Sessions of 10 s+, 2+ pages or a key event",
          },
          {
            label: "Engagement time",
            info: "traffic.engagementTime",
            value: (s) => s.engagementPerUser,
            format: "duration",
            hint: "Per active user",
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SourceCard
          source="ga"
          data={getGaDaily(window)}
          title="Daily traffic"
          subtitle="GA4, by the property's day"
          info="traffic.daily"
          className="lg:col-span-2"
          skeleton="trend"
          isEmpty={(d) => d.users.every((p) => p.value === 0)}
        >
          {(d) => (
            <TrendTabs
              views={[
                {
                  id: "users",
                  label: "Users",
                  points: d.users,
                },
                {
                  id: "sessions",
                  label: "Sessions",
                  points: d.sessions,
                },
                {
                  id: "pageviews",
                  label: "Pageviews",
                  points: d.pageviews,
                },
              ]}
            />
          )}
        </SourceCard>
        <SourceCard
          source="ga"
          data={getGaRealtime()}
          title="Right now"
          subtitle="Active users · last 30 minutes"
          info="traffic.realtime"
          fallback={<RealtimeBodySkeleton />}
          isEmpty={() => false}
        >
          {(r) => (
            <div className="space-y-4">
              <p className="font-mono text-3xl font-bold text-ink-50">
                {fmt(r.activeUsers)}
                <span className="ml-2 text-xs font-normal text-ink-400">
                  on the site
                </span>
              </p>
              {r.pages.length > 0 ? (
                <BarList items={r.pages} />
              ) : (
                <Placeholder>Nobody&apos;s on a page right now.</Placeholder>
              )}
            </div>
          )}
        </SourceCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {BREAKDOWN_CARDS.map((card) => (
          <SourceCard
            key={card.id}
            source="ga"
            data={getGaBreakdown(card.id, window)}
            title={card.title}
            subtitle={card.subtitle}
            info={card.info}
            rows={card.rows}
          >
            {(rows) => <BarList items={rows} />}
          </SourceCard>
        ))}
      </div>
    </div>
  );
};
