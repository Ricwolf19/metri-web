/**
 * The ONE switch for the sync bridges. Owner's call, 2026-12-01: the mirror keeps
 * every user's operations as rows of a single table (`sync_row`), and the app's
 * SQLite gets reshaped before sync is rebuilt, with only the essentials, close to
 * the Play Store launch. The mobile app pauses its side with its own `SYNC_PAUSED`.
 *
 * While true, `POST /api/sync/push` and `POST /api/sync/pull` answer
 * `503 { error: "sync_paused" }` before they read the session or touch the
 * database. The app reads that code as a maintenance pause: never a refused session
 * (it signs nobody out) and never a failure to report. The daily tombstone purge
 * (`/api/cron/purge-sync`) purges nothing while it is true: no device pulls during
 * the pause, so purging past the 90-day window would lose deletions and let the rows
 * come back on resume. Nothing else changes: the mirror keeps what was already
 * synced, the account pages and the monthly report still read it, and Premium stays
 * a plan (`can(plan, "sync")`). Flip it to false to resume, and set
 * `SYNC_RESUMED_ON` in the same change; the routes, the contract and the store are
 * untouched. The purge does NOT resume with it: it stays off for 90 days after
 * `SYNC_RESUMED_ON` (`tombstonePurgeHeld`; the cron's header says why).
 *
 * Isomorphic on purpose (no `server-only`, no `next/server`): the marketing and
 * account pages read the flag to say the pause beside the Premium plan.
 */
export const SYNC_PAUSED: boolean = true;

/**
 * The UTC day sync came back (`"YYYY-MM-DD"`), set in the same change that flips
 * `SYNC_PAUSED` to false; null while paused. The tombstone purge counts its 90 days
 * from it, and `paused.test.ts` fails while the switch is off without it.
 */
export const SYNC_RESUMED_ON: string | null = null;

/** Days the purge stays off after sync resumes: the tombstone window itself
 * (`TOMBSTONE_RETENTION_DAYS` in `store.ts`), which every tombstone spent with no
 * device pulling. */
const PURGE_HOLD_DAYS = 90;
const DAY_MS = 86_400_000;

/**
 * Whether the daily tombstone purge must purge nothing at `now`: while sync is
 * paused, and until 90 days after the day it resumed. A missing or unreadable
 * resume day holds it too: a late purge only keeps some dead rows a little longer,
 * an early one brings deleted rows back to life.
 */
export const tombstonePurgeHeld = (
  now: Date,
  paused: boolean,
  resumedOn: string | null,
): boolean => {
  if (paused || resumedOn === null) return true;
  const resumed = Date.parse(resumedOn);
  return (
    Number.isNaN(resumed) || now.getTime() < resumed + PURGE_HOLD_DAYS * DAY_MS
  );
};

/** The stable code of the pause — a wire contract with the app's `sync/errors.ts`. */
const SYNC_PAUSED_CODE = "sync_paused";

/** How long a paused client waits before it asks again: a day, since the pause
 * lasts weeks. */
const RETRY_AFTER_SECONDS = 86_400;

/** The answer both sync endpoints give while paused. Never cached: the switch can flip. */
export const syncPausedResponse = (): Response =>
  Response.json(
    { error: SYNC_PAUSED_CODE },
    {
      status: 503,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(RETRY_AFTER_SECONDS),
      },
    },
  );
