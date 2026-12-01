import { Suspense } from "react";

import {
  ActivitySection,
  CalendarSection,
  HeatmapSection,
} from "@/components/admin/analytics/HeatmapsPanel";
import { HeatmapControls } from "@/components/admin/heatmaps/HeatmapControls";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { RangeBar } from "@/components/admin/RangeBar";
import { SourceNotice } from "@/components/admin/SourceCard";
import { PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import {
  deviceWidthRange,
  HEATMAP_AGGS,
  HEATMAP_DEFAULTS,
  HEATMAP_DEVICES,
  HEATMAP_MAPS,
  HEATMAP_PAGES,
  HEATMAP_RETENTION_DAYS,
  parseHeatmapParams,
} from "@/lib/analytics/heatmaps";
import { clampWindow, type SearchParams } from "@/lib/analytics/range";
import { readAnalyticsRequest, windowKey } from "@/lib/analytics/request";
import { sourceMode } from "@/lib/analytics/sources";

type Props = { searchParams: Promise<SearchParams> };

const OPTIONS = {
  page: HEATMAP_PAGES.map((p) => ({
    id: p.id,
    label: p.label,
    hint: p.template ? "Every guide, drawn on the most read" : p.path,
  })),
  device: HEATMAP_DEVICES.map((d) => ({
    id: d.id,
    label: d.label,
    hint: deviceWidthRange(d),
  })),
  map: HEATMAP_MAPS.map((m) => ({ id: m.id, label: m.label })),
  count: HEATMAP_AGGS.map((a) => ({ id: a.id, label: a.label })),
};

// Each section is keyed by what it reads (the map by page, device, map,
// count and its clamped window; the grids by count and window), so changing
// any of them mounts fresh card bodies that show their loaders instead of
// the previous numbers, while the titles stay put.
const Dashboard = async ({ searchParams }: Props) => {
  const { params, today, window } = await readAnalyticsRequest(searchParams);
  const heat = parseHeatmapParams(params);
  const map = clampWindow(window, HEATMAP_RETENTION_DAYS);
  if (sourceMode("posthog") === "off") return <SourceNotice source="posthog" />;
  return (
    <>
      <RangeBar
        pathname="/admin/analytics/heatmaps"
        params={params}
        window={window}
        today={today}
        note={`The page map covers the last ${HEATMAP_RETENTION_DAYS} days at most; the two grids below cover the whole range`}
      />
      <div className="space-y-6">
        <SourceNotice source="posthog" />
        <HeatmapControls
          options={OPTIONS}
          value={{
            page: heat.page.id,
            device: heat.device.id,
            map: heat.map.id,
            count: heat.agg,
          }}
          defaults={HEATMAP_DEFAULTS}
        />
        <HeatmapSection
          key={`${heat.page.id}:${heat.device.id}:${heat.map.id}:${heat.agg}:${windowKey(map.window)}`}
          params={heat}
          window={map.window}
          clamped={map.clamped}
        />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <ActivitySection
            key={`activity:${heat.agg}:${windowKey(window)}`}
            window={window}
            agg={heat.agg}
          />
          <CalendarSection
            key={`calendar:${heat.agg}:${windowKey(window)}`}
            window={window}
            agg={heat.agg}
          />
        </div>
      </div>
    </>
  );
};

const AnalyticsHeatmapsPage = ({ searchParams }: Props) => (
  <>
    <PageHeader {...ADMIN_PAGES.heatmaps} />
    <Suspense
      fallback={
        <AdminSkeleton label="Loading heatmaps…" range body="heatmap" />
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  </>
);

export default AnalyticsHeatmapsPage;
