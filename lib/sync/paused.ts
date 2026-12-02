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
 * a plan (`can(plan, "sync")`). Flip it to false to resume; the routes, the contract
 * and the store are untouched. The purge does NOT resume with it: it stays off for
 * 90 days after sync comes back (the cron's header says why).
 *
 * Isomorphic on purpose (no `server-only`, no `next/server`): the marketing and
 * account pages read the flag to say the pause beside the Premium plan.
 */
export const SYNC_PAUSED: boolean = true;

/** The stable code of the pause — a wire contract with the app's `sync/errors.ts`. */
const SYNC_PAUSED_CODE = "sync_paused";

/** The answer both sync endpoints give while paused. Never cached: the switch can flip. */
export const syncPausedResponse = (): Response =>
  Response.json(
    { error: SYNC_PAUSED_CODE },
    {
      status: 503,
      headers: { "Cache-Control": "no-store", "Retry-After": "86400" },
    },
  );
