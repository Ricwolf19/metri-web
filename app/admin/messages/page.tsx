import { connection } from "next/server";
import { Suspense } from "react";

import { MessagesDesk } from "@/components/admin/messages/MessagesDesk";
import { ADMIN_PAGES } from "@/components/admin/nav";
import { Await, PageHeader } from "@/components/admin/ui";
import { AdminSkeleton } from "@/components/skeletons/AdminSkeleton";
import { ANALYTICS_TIME_ZONE, todayIn } from "@/lib/analytics/range";
import { requireAdmin } from "@/lib/auth/admin";
import { countAudience } from "@/lib/messages/audience";
import { EMPTY_MESSAGE } from "@/lib/messages/model";
import { listMessages } from "@/lib/messages/store";

// Starting a message sends its first batches as this page's server action.
export const maxDuration = 60;

const readDesk = async () => {
  await connection();
  // The admin is checked before the read: the layout's gate doesn't run on a
  // client navigation between admin pages.
  await requireAdmin();
  const [messages, readers] = await Promise.all([
    listMessages(),
    countAudience(EMPTY_MESSAGE.audience),
  ]);
  return {
    messages,
    readers,
    today: todayIn(ANALYTICS_TIME_ZONE, new Date()),
  };
};

const MessagesPage = () => {
  const desk = readDesk();
  return (
    <>
      <PageHeader {...ADMIN_PAGES.messages} />
      <Suspense
        fallback={<AdminSkeleton label="Loading messages…" body="messages" />}
      >
        <Await data={desk}>{(data) => <MessagesDesk {...data} />}</Await>
      </Suspense>
    </>
  );
};

export default MessagesPage;
