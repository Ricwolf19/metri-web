import { loadInitialList, type SearchParamsLike } from "listkit/server";
import { Suspense } from "react";

import { listAdminUsers } from "@/app/admin/users/actions";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { PageHeader } from "@/components/admin/ui";
import { UsersList } from "@/components/admin/UsersList";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import { usersListConfig } from "@/lib/lists/users";
import { requireAdmin } from "@/lib/auth/admin";

type SearchParams = Promise<SearchParamsLike>;

// The list is the only async part. Its first page is computed from the URL on
// the server (same query the client derives), so the table is in the HTML and
// the client skips its first fetch.
const UsersData = async ({ searchParams }: { searchParams: SearchParams }) => {
  // The layout's gate doesn't run on a client navigation between admin pages.
  await requireAdmin();
  const { initialData, initialQuery } = await loadInitialList(
    usersListConfig,
    await searchParams,
    listAdminUsers,
  );
  return <UsersList initialData={initialData} initialQuery={initialQuery} />;
};

const UsersPage = ({ searchParams }: { searchParams: SearchParams }) => (
  <>
    <PageHeader {...ADMIN_PAGES.users} />
    <Suspense fallback={<AdminSkeleton label="Loading users…" body="users" />}>
      <UsersData searchParams={searchParams} />
    </Suspense>
  </>
);

export default UsersPage;
