import { BarList, type BarItem } from "@/components/admin/charts/BarList";
import { FunnelChart } from "@/components/admin/charts/FunnelChart";
import { TrendTabs } from "@/components/admin/charts/TrendTabs";
import { SourceCard, SourceNotice } from "@/components/admin/SourceCard";
import { StatGrid } from "@/components/admin/StatGrid";
import { fmt } from "@/components/admin/ui";
import {
  type BehaviorSummary,
  type BreakdownId,
  FUNNELS,
  type FunnelId,
  getBehaviorSummary,
  getBreakdown,
  getDailyVisits,
  getFunnel,
  type RankedRow,
} from "@/lib/analytics/behavior";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { ratio } from "@/lib/analytics/format";
import {
  ANALYTICS_ZONE_LABEL,
  type AnalyticsWindow,
} from "@/lib/analytics/range";
import { sourceMode } from "@/lib/analytics/sources";

const BREAKDOWN_CARDS: {
  id: BreakdownId;
  title: string;
  subtitle: string;
  info: ExplainerId;
  /** Lines its skeleton draws: the reader's row limit. */
  rows: number;
  people?: string;
}[] = [
  {
    id: "pages",
    title: "Top pages",
    subtitle: "Pageviews",
    info: "behavior.pages",
    rows: 12,
    people: "people",
  },
  {
    id: "entryPages",
    title: "Entry pages",
    subtitle: "Where sessions start",
    info: "behavior.entryPages",
    rows: 10,
  },
  {
    id: "sources",
    title: "Sources",
    subtitle: "Referrer of each session's first page",
    info: "behavior.sources",
    rows: 10,
  },
  {
    id: "guides",
    title: "Guides read",
    subtitle: "Guide pageviews, both languages",
    info: "behavior.guides",
    rows: 10,
    people: "readers",
  },
  {
    id: "calculators",
    title: "Calculators used",
    subtitle: "calculator_used events",
    info: "behavior.calculators",
    rows: 17,
    people: "people",
  },
  {
    id: "languages",
    title: "Language",
    subtitle: "Visitors by the language of the pages they read",
    info: "behavior.languages",
    rows: 2,
    people: "pageviews",
  },
  {
    id: "countries",
    title: "Countries",
    subtitle: "Visitors by GeoIP country",
    info: "behavior.countries",
    rows: 10,
  },
  {
    id: "devices",
    title: "Devices",
    subtitle: "Visitors by device type",
    info: "behavior.devices",
    rows: 3,
  },
  {
    id: "browsers",
    title: "Browsers",
    subtitle: "Visitors by browser",
    info: "behavior.browsers",
    rows: 8,
  },
  {
    id: "events",
    title: "Product events",
    subtitle: "Every custom event, PostHog's own excluded",
    info: "behavior.events",
    rows: 15,
  },
];

const FUNNEL_INFO: Record<FunnelId, ExplainerId> = {
  signup: "behavior.funnel.signup",
  app: "behavior.funnel.app",
  quiz: "behavior.funnel.quiz",
};

const FUNNEL_IDS = Object.keys(FUNNELS) as FunnelId[];

const toBars = (rows: RankedRow[], people?: string): BarItem[] =>
  rows.map((r) => ({
    label: r.label,
    value: r.value,
    hint:
      people && r.people !== undefined
        ? `${fmt(r.people)} ${people}`
        : undefined,
  }));

const quizHint = (s: BehaviorSummary) => {
  const rate = ratio(s.quizCompleted, s.quizStarted);
  return rate === null
    ? "None started"
    : `${Math.round(rate * 100)}% of ${fmt(s.quizStarted)} started`;
};

/**
 * PostHog: what people do on the site in the window. Product events up top,
 * the daily trend, the three funnels that matter (sign-up, app download,
 * knowledge check) and where visits come from. Visitors are people PostHog
 * could tell apart; anyone who declined cookies isn't counted.
 *
 * Not async: every read starts here and is awaited inside its own card, so
 * labels and titles are on screen while the numbers load. The page keys the
 * panel by its window, so a new range shows the loaders again.
 */
export const BehaviorPanel = ({ window }: { window: AnalyticsWindow }) => {
  if (sourceMode("posthog") === "off") return <SourceNotice source="posthog" />;

  return (
    <div className="space-y-6">
      <SourceNotice source="posthog" />
      <StatGrid
        data={getBehaviorSummary(window)}
        failed="PostHog didn't answer. Try again in a minute."
        stats={[
          {
            label: "Visitors",
            info: "behavior.visitors",
            value: (s) => s.visitors,
            hint: "People with a pageview",
          },
          {
            label: "Pageviews",
            info: "behavior.pageviews",
            value: (s) => s.pageviews,
          },
          {
            label: "Calculator uses",
            info: "behavior.calculatorUses",
            value: (s) => s.calculatorUses,
          },
          {
            label: "Saved calculations",
            info: "behavior.calculationsSaved",
            value: (s) => s.calculationsSaved,
            hint: "By signed-in people",
          },
          {
            label: "Guide views",
            info: "behavior.guideViews",
            value: (s) => s.guideViews,
          },
          {
            label: "Knowledge checks finished",
            info: "behavior.quizCompleted",
            value: (s) => s.quizCompleted,
            hint: quizHint,
          },
          {
            label: "APK downloads",
            info: "behavior.apkDownloads",
            value: (s) => s.apkDownloads,
            hint: "Download button taps",
          },
          {
            label: "Sign-ups",
            info: "behavior.signups",
            value: (s) => s.signups,
            hint: "Accounts created",
          },
        ]}
      />

      <SourceCard
        source="posthog"
        data={getDailyVisits(window)}
        title="Daily visits"
        subtitle={`Visitors and pageviews by day, ${ANALYTICS_ZONE_LABEL} time`}
        info="behavior.daily"
        skeleton="trend"
        isEmpty={(d) => d.pageviews.every((p) => p.value === 0)}
      >
        {(d) => (
          <TrendTabs
            views={[
              { id: "visitors", label: "Visitors", points: d.visitors },
              {
                id: "pageviews",
                label: "Pageviews",
                points: d.pageviews,
              },
            ]}
          />
        )}
      </SourceCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {FUNNEL_IDS.map((id) => (
          <SourceCard
            key={id}
            source="posthog"
            data={getFunnel(id, window)}
            title={FUNNELS[id].title}
            subtitle={`${FUNNELS[id].subtitle} · in order, within 7 days`}
            info={FUNNEL_INFO[id]}
            skeleton="funnel"
            rows={FUNNELS[id].steps.length}
            isEmpty={(steps) => (steps[0]?.count ?? 0) === 0}
          >
            {(steps) => <FunnelChart steps={steps} />}
          </SourceCard>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {BREAKDOWN_CARDS.map((card) => (
          <SourceCard
            key={card.id}
            source="posthog"
            data={getBreakdown(card.id, window)}
            title={card.title}
            subtitle={card.subtitle}
            info={card.info}
            rows={card.rows}
            skeleton={card.people ? "bars-hint" : "bars"}
          >
            {(rows) => <BarList items={toBars(rows, card.people)} />}
          </SourceCard>
        ))}
      </div>
    </div>
  );
};
