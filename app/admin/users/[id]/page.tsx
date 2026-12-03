import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader, Panel } from "@/components/admin/ui";
import { BackToUsers } from "@/components/admin/users/BackToUsers";
import { USER_PAGE } from "@/components/admin/users/sections";
import { UserDetail } from "@/components/admin/users/UserDetail";
import { UserDetailSkeleton } from "@/components/skeletons/AdminUsersSkeleton";
import { SkeletonScreen } from "@/components/ui/Skeleton";
import { requireAdmin } from "@/lib/auth/admin";
import { readAdminUserDetail } from "@/lib/lists/user-detail";

type Params = Promise<{ id: string }>;

/** User ids can't be known at build, but Cache Components needs one param to
 * prerender the shell: the root layout's i18n provider reads the pathname,
 * which a route with an unlisted dynamic param would make runtime data. The
 * placeholder renders nothing real (the read sits behind `requireAdmin`, which
 * reads the request, and an unknown id is a 404); every real id renders on
 * request. */
export const generateStaticParams = () => [{ id: "__placeholder__" }];

/**
 * The read. The layout's gate doesn't run on a client navigation between
 * admin pages (only this segment is fetched), so the page checks the admin
 * itself before it reads anyone's sessions.
 */
const UserData = async ({ params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const result = await readAdminUserDetail(id);
  if (result.status === "missing") notFound();
  if (result.status === "failed")
    return (
      <Panel>
        <p className="text-sm text-ink-400">
          The database didn&apos;t answer. Reload in a minute.
        </p>
      </Panel>
    );
  return <UserDetail detail={result.detail} />;
};

/** One user in full. Not async: the back link and header render at once;
 * only the body waits on the read (params are request data under Cache
 * Components, so they're read inside the Suspense). */
const UserPage = ({ params }: { params: Params }) => (
  <>
    <BackToUsers />
    <PageHeader {...USER_PAGE} />
    <Suspense
      fallback={
        <SkeletonScreen label="Loading user…">
          <UserDetailSkeleton />
        </SkeletonScreen>
      }
    >
      <UserData params={params} />
    </Suspense>
  </>
);

export default UserPage;
