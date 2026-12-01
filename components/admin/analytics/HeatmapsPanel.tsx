import { CalendarHeatmap } from "@/components/admin/charts/CalendarHeatmap";
import { HourHeatmap } from "@/components/admin/charts/HourHeatmap";
import {
  type Guide,
  PagePreview,
} from "@/components/admin/heatmaps/PagePreview";
import { SourceCard } from "@/components/admin/SourceCard";
import { StatGrid } from "@/components/admin/StatGrid";
import { fmt } from "@/components/admin/ui";
import { MapBodySkeleton } from "@/components/skeletons/AdminCardSkeleton";
import { getActivityGrid, getDailyActivity } from "@/lib/analytics/behavior";
import type { ExplainerId } from "@/lib/analytics/explainers";
import { formatMetric, ratio } from "@/lib/analytics/format";
import {
  depthReachedBy,
  heatGradientCss,
  intensityCap,
  pointStats,
  REACH_MARKERS,
  scrolledPast,
  scrollReachBands,
} from "@/lib/analytics/heat";
import {
  getHeatFold,
  getHeatPoints,
  getHeatZones,
  getScrollDepth,
  previewPath,
} from "@/lib/analytics/heatmap-queries";
import {
  deviceWidthRange,
  HEATMAP_POINT_LIMIT,
  HEATMAP_RETENTION_DAYS,
  type HeatmapMap,
  type HeatmapParams,
} from "@/lib/analytics/heatmaps";
import {
  ANALYTICS_ZONE_LABEL,
  type AnalyticsWindow,
  windowLabel,
} from "@/lib/analytics/range";

const MAP_INFO: Record<HeatmapMap["id"], ExplainerId> = {
  click: "heatmaps.map.click",
  rageclick: "heatmaps.map.rageclick",
  deadclick: "heatmaps.map.deadclick",
  mousemove: "heatmaps.map.mousemove",
  scrolldepth: "heatmaps.map.scrolldepth",
};

const Legend = ({ low, high }: { low: string; high: string }) => (
  <div className="flex items-center gap-3 font-mono text-[11px] text-ink-400">
    <span>{low}</span>
    <span
      aria-hidden
      className="h-2 w-40 rounded-full"
      style={{ background: heatGradientCss() }}
    />
    <span>{high}</span>
  </div>
);

const Notes = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-1 pl-5 text-xs text-ink-400">
    {items.map((n) => (
      <li key={n}>{n}</li>
    ))}
  </ul>
);

/**
 * The page map: heat from PostHog's heatmap data over the live page at the
 * chosen device's viewport. Clicks, rage clicks, dead clicks and movement draw
 * as blobs; scroll depth as bands coloured by the share of visits that got
 * that far.
 *
 * Not async: the title, the subtitle and the four headline labels come from
 * the URL and render at once; the numbers and the preview wait on their own.
 */
export const HeatmapSection = ({
  params,
  window,
  clamped,
}: {
  params: HeatmapParams;
  window: AnalyticsWindow;
  clamped: boolean;
}) => {
  const { page, device, map, agg } = params;
  const title = `${map.label} on ${page.label}`;
  // A clamped window keeps its preset, which would still say "12 months".
  const span = windowLabel(clamped ? { ...window, preset: "custom" } : window);
  const subtitle = `${device.label} (${deviceWidthRange(device)}) · ${agg === "unique" ? "unique visitors" : "every interaction"} · ${span}`;
  const notes = [
    "English and Spanish visits together, drawn on the English page.",
    page.template
      ? "Every guide's heat together, drawn on the most read one; guides differ in length, so lower spots are approximate."
      : null,
    "Your own visits aren't in it: nothing is tracked inside this preview.",
    "Only visitors who accepted cookies are recorded, and only with heatmaps enabled in the PostHog project's settings.",
    map.id === "deadclick"
      ? "A dead click is a click that changed nothing on the page within a moment."
      : null,
    clamped
      ? `PostHog keeps heatmaps for ${HEATMAP_RETENTION_DAYS} days, so the map starts there.`
      : null,
  ].filter((n): n is string => n !== null);
  const src = previewPath(params, window);

  if (map.id === "scrolldepth") {
    const data = Promise.all([src, getScrollDepth(params, window)]).then(
      ([s, buckets]) => (buckets === null ? null : { src: s, buckets }),
    );
    const stats = data.then((d) => {
      if (!d || d.buckets.length === 0) return null;
      const bands = scrollReachBands(d.buckets);
      return {
        total: d.buckets.reduce((n, b) => n + b.count, 0),
        half: depthReachedBy(bands, 0.5),
        pastFirst: scrolledPast(d.buckets, device.height),
        deepest: bands.at(-1)?.bottom ?? 0,
      };
    });
    return (
      <SourceCard
        source="posthog"
        data={data}
        title={title}
        subtitle={subtitle}
        info={MAP_INFO[map.id]}
        fallback={<MapBodySkeleton />}
        isEmpty={(d) => d.buckets.length === 0}
        empty="No scroll depth recorded for this page and device in the range."
        lead={
          <StatGrid
            data={stats}
            stats={[
              {
                label: agg === "unique" ? "Visitors" : "Visits",
                info: "heatmaps.scroll.visits",
                value: (s) => s.total,
              },
              {
                label: "Half of visits reached",
                info: "heatmaps.scroll.half",
                value: (s) => s.half,
                hint: "px from the top",
              },
              {
                label: "Scrolled past the first screen",
                info: "heatmaps.scroll.pastFirst",
                value: (s) => s.pastFirst,
                format: "percent",
                hint: `Below ${fmt(device.height)} px`,
              },
              {
                label: "Deepest",
                info: "heatmaps.scroll.deepest",
                value: (s) => s.deepest,
                hint: "px",
              },
            ]}
          />
        }
      >
        {({ src: path, buckets }) => {
          const bands = scrollReachBands(buckets);
          const markers: Guide[] = REACH_MARKERS.map((share) => ({
            y: depthReachedBy(bands, share),
            label: `${Math.round(share * 100)}% of visits reached here`,
          })).filter((m) => m.y > 0);
          return (
            <div className="space-y-5">
              <PagePreview
                src={path}
                summary={`${title}: half of visits reached ${fmt(depthReachedBy(bands, 0.5))} px`}
                width={device.width}
                height={device.height}
                points={[]}
                bands={bands}
                markers={markers}
                fold={{
                  y: device.height,
                  label: `First screen (${device.width}×${device.height})`,
                }}
              />
              <Legend low="0% reached" high="100% reached" />
              <Notes items={notes} />
            </div>
          );
        }}
      </SourceCard>
    );
  }

  const data = Promise.all([
    src,
    getHeatPoints(params, window),
    getHeatFold(params, window),
    getHeatZones(params, window),
  ]).then(([s, points, fold, zones]) =>
    points === null ? null : { src: s, points, fold, zones: zones ?? [] },
  );
  const stats = data.then((d) => {
    if (!d || d.points.length === 0) return null;
    return {
      ...pointStats(d.points),
      below: d.fold ? ratio(d.fold.belowFold, d.fold.total) : null,
      foldY: d.fold?.medianViewport ?? device.height,
    };
  });
  return (
    <SourceCard
      source="posthog"
      data={data}
      title={title}
      subtitle={subtitle}
      info={MAP_INFO[map.id]}
      fallback={<MapBodySkeleton />}
      isEmpty={(d) => d.points.length === 0}
      empty={`No ${map.noun} recorded for this page and device in the range.`}
      lead={
        <StatGrid
          data={stats}
          stats={[
            agg === "unique"
              ? {
                  label: "Visitors at the hottest spot",
                  info: "heatmaps.points.hottest",
                  value: (s) => s.hottest,
                }
              : {
                  label: `Total ${map.noun}`,
                  info: "heatmaps.points.total",
                  value: (s) => s.total,
                },
            {
              label: "Below the fold",
              info: "heatmaps.points.belowFold",
              value: (s) => s.below,
              format: "percent",
              hint: (s) => `Under the first ${fmt(s.foldY)} px`,
            },
            {
              label: "On fixed elements",
              info: "heatmaps.points.fixed",
              value: (s) => s.fixedShare,
              format: "percent",
              hint: "Header, menus, dialogs",
            },
            {
              label: "Distinct spots",
              info: "heatmaps.points.spots",
              value: (s) => s.spots,
              hint: (s) =>
                s.spots >= HEATMAP_POINT_LIMIT ? "The busiest only" : undefined,
            },
          ]}
        />
      }
    >
      {({ src: path, points, fold, zones }) => {
        const stat = pointStats(points);
        const foldY = fold?.medianViewport ?? device.height;
        const limited =
          points.length >= HEATMAP_POINT_LIMIT
            ? [`Only the ${fmt(HEATMAP_POINT_LIMIT)} busiest spots are drawn.`]
            : [];
        return (
          <div className="space-y-5">
            <PagePreview
              src={path}
              summary={`${title}: ${fmt(stat.total)} ${map.noun} across ${fmt(stat.spots)} spots`}
              width={device.width}
              height={device.height}
              points={points}
              bands={[]}
              markers={[]}
              fold={{ y: foldY, label: "Fold" }}
              zones={zones}
              noun={map.noun}
            />
            <Legend
              low={`Fewer ${map.noun}`}
              high={`${formatMetric(intensityCap(points))}+ ${map.noun}`}
            />
            <Notes items={[...notes, ...limited]} />
          </div>
        );
      }}
    </SourceCard>
  );
};

/** When people browse: pageviews by weekday and hour, the full range. */
export const ActivitySection = ({
  window,
  agg,
}: {
  window: AnalyticsWindow;
  agg: HeatmapParams["agg"];
}) => {
  const noun = agg === "unique" ? "Visitors" : "Pageviews";
  return (
    <SourceCard
      source="posthog"
      data={getActivityGrid(window, agg)}
      title="When people browse"
      subtitle={`${noun} by weekday and hour · ${ANALYTICS_ZONE_LABEL} time`}
      info="heatmaps.activity"
      skeleton="hours"
      isEmpty={(c) => c.flat().every((n) => n === 0)}
    >
      {(c) => (
        <HourHeatmap
          cells={c}
          title={`${noun} by weekday and hour`}
          zone={ANALYTICS_ZONE_LABEL}
        />
      )}
    </SourceCard>
  );
};

/** Day by day across the full range. */
export const CalendarSection = ({
  window,
  agg,
}: {
  window: AnalyticsWindow;
  agg: HeatmapParams["agg"];
}) => {
  const noun = agg === "unique" ? "Visitors" : "Pageviews";
  return (
    <SourceCard
      source="posthog"
      data={getDailyActivity(window, agg)}
      title="Day by day"
      subtitle={`${noun} per day · ${ANALYTICS_ZONE_LABEL} time`}
      info="heatmaps.calendar"
      skeleton="calendar"
      isEmpty={(d) => d.every((x) => x.count === 0)}
    >
      {(d) => <CalendarHeatmap days={d} title={`${noun} per day`} />}
    </SourceCard>
  );
};
