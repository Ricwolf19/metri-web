import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";

const SearchLoading = () => (
  <AdminSkeleton
    label="Loading Search Console…"
    page="search"
    range
    body="search"
  />
);

export default SearchLoading;
