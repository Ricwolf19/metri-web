import { PageHeader } from "@/components/admin/ui";
import { BackToUsers } from "@/components/admin/users/BackToUsers";
import { USER_PAGE } from "@/components/admin/users/sections";
import { UserDetailSkeleton } from "@/components/skeletons/AdminUsersSkeleton";
import { SkeletonScreen } from "@/components/ui/Skeleton";

/** A user's page while it loads: its real back link and header, then the
 * page's blocks in grey under their real section titles. */
const UserLoading = () => (
  <>
    <BackToUsers />
    <PageHeader {...USER_PAGE} />
    <SkeletonScreen label="Loading user…">
      <UserDetailSkeleton />
    </SkeletonScreen>
  </>
);

export default UserLoading;
