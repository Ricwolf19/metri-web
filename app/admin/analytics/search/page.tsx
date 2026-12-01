import { Suspense } from "react";

import { IndexCoverage } from "@/components/admin/analytics/IndexCoverage";
import { SearchPanel } from "@/components/admin/analytics/SearchPanel";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { RangeBar } from "@/components/admin/RangeBar";
import { PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import { type SearchParams, windowLabel } from "@/lib/analytics/range";
import { readAnalyticsRequest, windowKey } from "@/lib/analytics/request";
import { SEARCH_CONSOLE_LAG_DAYS, searchWindow } from "@/lib/analytics/search";
import { sourceMode } from "@/lib/analytics/sources";

type Props = { searchParams: Promise<SearchParams> };

const Dashboard = async ({ searchParams }: Props) => {
  const { params, today, window } = await readAnalyticsRequest(searchParams);
  const search = searchWindow(window, today);
  return (
    <>
      <RangeBar
        pathname="/admin/analytics/search"
        params={params}
        window={window}
        today={today}
        note={
          search.shifted
            ? `Search Console finalizes a day about ${SEARCH_CONSOLE_LAG_DAYS} days after it ends, so this shows ${windowLabel({ ...search.window, preset: "custom" })}`
            : "Final Search Console data"
        }
      />
      <div className="space-y-6">
        <SearchPanel key={windowKey(search.window)} window={search.window} />
        {/* Index coverage ignores the range: it is today's state of every
            sitemap URL, so it isn't keyed and never reloads with it. With
            Search Console off, the panel's connect card says it all. */}
        {sourceMode("gsc") === "off" ? null : <IndexCoverage />}
      </div>
    </>
  );
};

const AnalyticsSearchPage = ({ searchParams }: Props) => (
  <>
    <PageHeader {...ADMIN_PAGES.search} />
    <Suspense
      fallback={
        <AdminSkeleton label="Loading Search Console…" range body="search" />
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  </>
);

export default AnalyticsSearchPage;
