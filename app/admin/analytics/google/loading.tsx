import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const TrafficLoading = () => (
  <AdminSkeleton label="Loading Google Analytics…" page="traffic" range />
);

export default TrafficLoading;
