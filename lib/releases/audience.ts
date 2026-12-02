import "server-only";

import { and, count, eq, lte, type SQL, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";

/**
 * Who a release's email is for: verified accounts that kept release emails
 * on and existed when the release was published. Freezing the audience at
 * publication and resuming by id (`notify_cursor`, the last id sent) is what
 * keeps a retry from re-mailing anyone: a signup or an opt-out between
 * attempts can no longer shift which people land in which batch. The send
 * (`notify.ts`) and the admin board's "sent N of M" read the same set.
 */
export const releaseAudience = (publishedAt: Date): SQL | undefined =>
  and(
    eq(user.emailVerified, true),
    eq(user.releaseEmails, true),
    lte(user.createdAt, publishedAt),
  );

/** How far a stopped run got: the audience up to `cursor`, of all of it.
 * Read live, so an opt-out since the run shrinks both numbers. */
export const countEmailProgress = async (
  publishedAt: Date,
  cursor: string,
): Promise<{ sent: number; total: number }> => {
  const [row] = await db
    .select({
      total: count(),
      sent: sql<number>`count(*) filter (where ${user.id} <= ${cursor})`.mapWith(
        Number,
      ),
    })
    .from(user)
    .where(releaseAudience(publishedAt));
  return { sent: row?.sent ?? 0, total: row?.total ?? 0 };
};
