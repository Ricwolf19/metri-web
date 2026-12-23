import "server-only";

import { and, count, eq, gt, inArray, lte, type SQL, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { user, userProfile } from "@/lib/db/schema";

import type { MessageAudience } from "./model";

const DAY_MS = 86_400_000;
/** An after-sign-up message still reaches an account this many days late (a
 * spent quota, a failed run), and no later: whoever turns the news on months
 * after joining is past it. */
const SIGNUP_GRACE_DAYS = 7;

/** The accounts `localeFromTag` reads as Spanish; everyone else gets English. */
const readsSpanish: SQL = sql`lower(coalesce(${userProfile.locale}, '')) like 'es%'`;

type Signup = { delayDays: number; activatedAt: Date; now: Date };

/** Accounts whose day, `delayDays` after they signed up, has come since the
 * message was switched on and within the grace. */
const reachesItsDay = ({ delayDays, activatedAt, now }: Signup) => {
  const delay = delayDays * DAY_MS;
  const since = Math.max(
    activatedAt.getTime(),
    now.getTime() - SIGNUP_GRACE_DAYS * DAY_MS,
  );
  return and(
    lte(user.createdAt, new Date(now.getTime() - delay)),
    gt(user.createdAt, new Date(since - delay)),
  );
};

/**
 * Who a message is for, over `"user"` joined to `user_profile`: verified
 * accounts that turned Metri's news on, never anyone else, whatever the
 * message says. An after-sign-up message takes only accounts that reach its
 * day once it is on, so switching one on never mails everyone who signed up
 * before, and only around that day.
 */
export const messageAudience = (
  audience: MessageAudience,
  signup?: Signup,
): SQL | undefined => {
  const { locale, plan, emails } = audience;
  return and(
    eq(user.emailVerified, true),
    eq(user.newsEmails, true),
    locale === "es" ? readsSpanish : undefined,
    locale === "en" ? sql`not (${readsSpanish})` : undefined,
    plan === "all" ? undefined : eq(user.plan, plan),
    emails.length > 0
      ? inArray(sql<string>`lower(${user.email})`, emails)
      : undefined,
    signup && reachesItsDay(signup),
  );
};

/** How many accounts an audience holds today, of every one with news on. */
export const countAudience = async (
  audience: MessageAudience,
): Promise<number> => {
  const [row] = await db
    .select({ n: count() })
    .from(user)
    .leftJoin(userProfile, eq(userProfile.id, user.id))
    .where(messageAudience(audience));
  return row?.n ?? 0;
};
