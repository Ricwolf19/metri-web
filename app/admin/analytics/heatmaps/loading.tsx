import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const HeatmapsLoading = () => (
  <AdminSkeleton
    label="Loading heatmaps…"
    page="heatmaps"
    range
    body="heatmap"
  />
);

export default HeatmapsLoading;
