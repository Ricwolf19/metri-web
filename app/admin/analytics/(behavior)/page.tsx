import { Suspense } from "react";

import { BehaviorPanel } from "@/components/admin/analytics/BehaviorPanel";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { RangeBar } from "@/components/admin/RangeBar";
import { PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import { ANALYTICS_ZONE_LABEL, type SearchParams } from "@/lib/analytics/range";
import { readAnalyticsRequest, windowKey } from "@/lib/analytics/request";

type Props = { searchParams: Promise<SearchParams> };

// The panel is keyed by the window: a new range mounts fresh card bodies, so
// they show their loaders instead of the previous range's numbers, while the
// titles (static) stay put.
const Dashboard = async ({ searchParams }: Props) => {
  const { params, today, window } = await readAnalyticsRequest(searchParams);
  return (
    <>
      <RangeBar
        pathname="/admin/analytics"
        params={params}
        window={window}
        today={today}
        note={`Days in ${ANALYTICS_ZONE_LABEL} time · visitors who declined cookies aren't counted`}
      />
      <BehaviorPanel key={windowKey(window)} window={window} />
    </>
  );
};

const AnalyticsBehaviorPage = ({ searchParams }: Props) => (
  <>
    <PageHeader {...ADMIN_PAGES.behavior} />
    <Suspense
      fallback={
        <AdminSkeleton label="Loading PostHog…" range body="dashboard" />
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  </>
);

export default AnalyticsBehaviorPage;
