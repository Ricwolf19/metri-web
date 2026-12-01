import { connection } from "next/server";

import { ADMIN_PAGES } from "@/components/admin/nav";
import { ReleaseBoard } from "@/components/admin/releases/ReleaseBoard";
import { PageHeader } from "@/components/admin/ui";
import { readReleaseBoard } from "@/lib/releases/board";

// "Sync and send" runs the release webhook's whole step as this page's server
// action: a GitHub read, then the announcement in 100-message batches paced
// 600 ms apart. Same budget as the webhook route.
export const maxDuration = 60;

/**
 * Where each mobile app release stands. Not async: the header renders at
 * once and the board's bodies wait on one live read, started only once the
 * request is known (nothing here is prerendered or cached).
 */
const ReleasesPage = () => {
  const board = connection().then(() => readReleaseBoard());
  return (
    <>
      <PageHeader {...ADMIN_PAGES.releases} />
      <ReleaseBoard board={board} />
    </>
  );
};

export default ReleasesPage;
