import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const CalculationsLoading = () => (
  <AdminSkeleton
    label="Loading calculations…"
    page="calculations"
    body="list"
  />
);

export default CalculationsLoading;
