import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const ErrorsLoading = () => (
  <AdminSkeleton label="Loading Sentry…" page="errors" range />
);

export default ErrorsLoading;
