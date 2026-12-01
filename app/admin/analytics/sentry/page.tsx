import { Suspense } from "react";

import { ErrorsPanel } from "@/components/admin/analytics/ErrorsPanel";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { RangeBar } from "@/components/admin/RangeBar";
import { PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import { SENTRY_MAX_DAYS, sentryPeriod } from "@/lib/analytics/errors";
import type { SearchParams } from "@/lib/analytics/range";
import { readAnalyticsRequest, windowKey } from "@/lib/analytics/request";

type Props = { searchParams: Promise<SearchParams> };

const Dashboard = async ({ searchParams }: Props) => {
  const { params, today, window } = await readAnalyticsRequest(searchParams);
  const { clamped } = sentryPeriod(window, today);
  return (
    <>
      <RangeBar
        pathname="/admin/analytics/sentry"
        params={params}
        window={window}
        today={today}
        note={
          clamped
            ? `Sentry is read for the last ${SENTRY_MAX_DAYS} days of the range at most`
            : "Sentry's own clock (UTC)"
        }
      />
      <ErrorsPanel key={windowKey(window)} window={window} today={today} />
    </>
  );
};

const AnalyticsErrorsPage = ({ searchParams }: Props) => (
  <>
    <PageHeader {...ADMIN_PAGES.errors} />
    <Suspense
      fallback={
        <AdminSkeleton label="Loading Sentry…" range body="dashboard" />
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  </>
);

export default AnalyticsErrorsPage;
