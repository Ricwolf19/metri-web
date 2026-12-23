import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const MessagesLoading = () => (
  <AdminSkeleton label="Loading messages…" page="messages" body="messages" />
);

export default MessagesLoading;
