import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

// In the (overview) group so it wraps the overview alone: a loading.tsx at
// /admin would also stand in for every section below it, under this title.
const OverviewLoading = () => (
  <AdminSkeleton
    label="Loading the overview…"
    page="overview"
    body="overview"
  />
);

export default OverviewLoading;
