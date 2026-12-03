import { loadInitialList, type SearchParamsLike } from "listkit/server";
import { Suspense } from "react";

import { listAdminCalculations } from "@/app/admin/calculations/actions";
import { CalculationsList } from "@/components/admin/CalculationsList";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import { calculationsListConfig } from "@/lib/lists/calculations";
import { requireAdmin } from "@/lib/auth/admin";

type SearchParams = Promise<SearchParamsLike>;

const CalculationsData = async ({
  searchParams,
}: {
  searchParams: SearchParams;
}) => {
  // The layout's gate doesn't run on a client navigation between admin pages.
  await requireAdmin();
  const { initialData, initialQuery } = await loadInitialList(
    calculationsListConfig,
    await searchParams,
    listAdminCalculations,
  );
  return (
    <CalculationsList initialData={initialData} initialQuery={initialQuery} />
  );
};

const CalculationsPage = ({ searchParams }: { searchParams: SearchParams }) => (
  <>
    <PageHeader {...ADMIN_PAGES.calculations} />
    <Suspense
      fallback={<AdminSkeleton label="Loading calculations…" body="list" />}
    >
      <CalculationsData searchParams={searchParams} />
    </Suspense>
  </>
);

export default CalculationsPage;
