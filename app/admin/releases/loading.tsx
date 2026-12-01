import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const ReleasesLoading = () => (
  <AdminSkeleton label="Loading releases…" page="releases" body="releases" />
);

export default ReleasesLoading;
