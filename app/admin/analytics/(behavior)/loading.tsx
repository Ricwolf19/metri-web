import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

// In the (behavior) group so it wraps this tab alone, not the other tabs.
const BehaviorLoading = () => (
  <AdminSkeleton label="Loading PostHog…" page="behavior" range />
);

export default BehaviorLoading;
