import { type SQL, sql } from "drizzle-orm";

import {
  account,
  calculationLog,
  favorite,
  messageDelivery,
  monthlyReport,
  quizAttempt,
  roadmap,
  session,
  subscription,
  syncRow,
  user,
  userProfile,
} from "@/lib/db/schema";

/**
 * Which accounts nobody ever opened, shared by the monthly purge
 * (`/api/cron/purge-unverified`) and the bot purge (`scripts/purge-bot-users.ts`).
 * Plain SQL over the schema, no `server-only`: the script runs it outside Next.
 *
 * A verification link lasts an hour, so an address still unconfirmed after a
 * week never will be: the privacy policy says such an account is deleted
 * automatically after 7 days (`lib/legal/content.ts`).
 */
export const UNVERIFIED_GRACE_DAYS = 7;

/** At most this many accounts go per run; the rest wait for the next. */
export const UNVERIFIED_PURGE_LIMIT = 500;

/** The column that ties each table of a person's own data to them (every
 * table keyed to a user but `account` and `session`, held by its test). */
export const OWNED_DATA = [
  calculationLog.userId,
  quizAttempt.userId,
  roadmap.userId,
  favorite.userId,
  syncRow.userId,
  userProfile.id,
  subscription.userId,
  monthlyReport.userId,
  messageDelivery.userId,
] as const;

/** An email account (`role` user) whose address was never confirmed. */
export const unconfirmedUser: SQL = sql`${user.emailVerified} = false and ${user.role} = 'user'`;

/**
 * Never used: no way in but a password (no Google or GitHub, which would have
 * verified the address), never signed in (no session), and nothing of theirs
 * stored anywhere.
 */
export const neverUsed: SQL = sql.join(
  [
    sql`not exists (select 1 from ${account} where ${account.userId} = ${user.id} and ${account.providerId} <> 'credential')`,
    sql`not exists (select 1 from ${session} where ${session.userId} = ${user.id})`,
    ...OWNED_DATA.map(
      (owner) =>
        sql`not exists (select 1 from ${owner.table} where ${owner} = ${user.id})`,
    ),
  ],
  sql` and `,
);

/** When an unconfirmed account made at `now` would be due: a week before. */
export const unverifiedCutoff = (now: Date): Date =>
  new Date(now.getTime() - UNVERIFIED_GRACE_DAYS * 86_400_000);

/**
 * The monthly purge's whole condition on `"user"`: unconfirmed, older than the
 * grace week (by `now`), and never used.
 *
 * `created_at` is a timestamp without zone holding UTC, so the cutoff goes in
 * as a UTC ISO string: a `Date` would be written in the client's zone.
 */
export const abandonedSignUp = (now: Date): SQL =>
  sql`${unconfirmedUser} and ${user.createdAt} < ${unverifiedCutoff(now).toISOString()} and ${neverUsed}`;
