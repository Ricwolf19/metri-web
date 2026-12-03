import * as Sentry from "@sentry/nextjs";
import { and, asc, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";

import { abandonedSignUp, UNVERIFIED_PURGE_LIMIT } from "@/lib/auth/unverified";
import { isCronRequest } from "@/lib/cron";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { event } from "@/lib/log/logger";
import { removeAvatars } from "@/lib/storage/avatar";

/**
 * Delete up to `UNVERIFIED_PURGE_LIMIT` abandoned sign-ups, oldest first, and
 * say which went. One statement, so it is atomic on its own (neon-http has
 * no `db.transaction()`, and a `db.batch()` of one adds nothing), and the
 * schema's `on delete cascade` takes each user's `account` row (the password)
 * with it. The condition sits on the delete as well as on the
 * pick, so a user who confirms their address while it runs is re-checked on
 * their updated row and kept.
 */
const purgeAbandonedSignUps = async (now: Date): Promise<string[]> => {
  const due = abandonedSignUp(now);
  const oldest = db
    .select({ id: user.id })
    .from(user)
    .where(due)
    .orderBy(asc(user.createdAt))
    .limit(UNVERIFIED_PURGE_LIMIT);
  const deleted = await db
    .delete(user)
    .where(and(due, inArray(user.id, oldest)))
    .returning({ id: user.id });
  return deleted.map((row) => row.id);
};

/**
 * GET /api/cron/purge-unverified — monthly, invoked by Vercel Cron (see
 * `vercel.json`), guarded by `isCronRequest`.
 *
 * Deletes email sign-ups whose address was never confirmed a week on, and
 * that were never used (`lib/auth/unverified.ts` has the whole condition):
 * mostly bots, and people who typed someone else's address. The privacy
 * policy promises it (`lib/legal/content.ts`). Their uploaded photos go from
 * the bucket afterwards, best-effort (an account never signed in can't have
 * one, but the rule is that a deletion takes the photo): a storage failure is
 * logged and never fails the purge.
 */
export const GET = async (req: Request) => {
  if (!isCronRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const purgedIds = await purgeAbandonedSignUps(new Date());
    const purged = purgedIds.length;
    event.info("cron.purge-unverified", {
      purged,
      limit: UNVERIFIED_PURGE_LIMIT,
    });
    await removeAvatars(purgedIds);
    return NextResponse.json({ ok: true, purged });
  } catch (error) {
    event.error("cron.purge-unverified-failed", { error });
    Sentry.captureException(error);
    return NextResponse.json({ error: "purge_failed" }, { status: 500 });
  }
};
