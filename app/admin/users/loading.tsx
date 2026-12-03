import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const UsersLoading = () => (
  <AdminSkeleton label="Loading users…" page="users" body="users" />
);

export default UsersLoading;
