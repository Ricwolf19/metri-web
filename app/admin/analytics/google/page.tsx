import { Suspense } from "react";

import { TrafficPanel } from "@/components/admin/analytics/TrafficPanel";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { RangeBar } from "@/components/admin/RangeBar";
import { PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import type { SearchParams } from "@/lib/analytics/range";
import { readAnalyticsRequest, windowKey } from "@/lib/analytics/request";

type Props = { searchParams: Promise<SearchParams> };

const Dashboard = async ({ searchParams }: Props) => {
  const { params, today, window } = await readAnalyticsRequest(searchParams);
  return (
    <>
      <RangeBar
        pathname="/admin/analytics/google"
        params={params}
        window={window}
        today={today}
        note="GA4 counts days in its property's time zone"
      />
      <TrafficPanel key={windowKey(window)} window={window} />
    </>
  );
};

const AnalyticsTrafficPage = ({ searchParams }: Props) => (
  <>
    <PageHeader {...ADMIN_PAGES.traffic} />
    <Suspense
      fallback={
        <AdminSkeleton
          label="Loading Google Analytics…"
          range
          body="dashboard"
        />
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  </>
);

export default AnalyticsTrafficPage;
