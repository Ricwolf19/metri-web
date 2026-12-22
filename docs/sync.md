# Premium sync — server side

The web half of the app's sync: `app/api/sync/{push,pull}` over one mirror table, `sync_row`
(`lib/db/schema.ts`). The mobile half (when it runs, how rows are gathered and applied) is app
`src/features/sync/AGENTS.md`. `lib/sync` holds the code: `contract.ts` validates every push body,
`guard.ts` checks the session and the plan, `store.ts` writes and reads; their headers carry the
mechanics.

**Paused since 2026-12-01** (owner's call; it returns rebuilt, near the Play Store launch).
`SYNC_PAUSED` in `lib/sync/paused.ts` is the one switch, and its header says what stays on.

## The model

- **Delta sync, last write wins.** A push upserts rows keyed `(userId, tableName, rowId)`; a pull
  returns what changed after a cursor. The table holds each row's latest state, not a history.
- **The payload is opaque**: `data` is `jsonb` this server never reads, so the app's schema can
  change without a migration here. Compatibility lives on the client instead
  ([schema drift](#schema-drift)).
- **Two clocks.** `updatedAt` is the client's and decides conflicts; `serverUpdatedAt` is this
  server's and is the pull cursor, since a cursor needs a single clock.

## Rules the server enforces

- **`userId` comes from the session, never the body**: the wire format has no user field.
- **The plan is re-read from the database** (30 s cache per instance), since the session cookie's
  copy lets a revoked plan keep syncing. The admin's plan change calls `invalidatePlanCache`.
- **Tables are allow-listed** in `SYNC_TABLES`. One unknown table fails the whole push, so **a new
  table deploys here before the app that writes it**. A new column needs nothing here.
- **Client timestamps are clamped** to five minutes ahead: a clock set in the future would win every
  conflict forever.
- **Duplicate keys in a batch collapse to the newest**, or Postgres rejects the whole statement.
- **Echo suppression**: rows carry the writing device's `origin`, and a pull skips the caller's own.
- **A write wins only when strictly newer (`>`)**: with `>=`, a second device re-pushing what it
  pulled restamps the row and makes every other device download the history again.
- **`hasMore` must be honoured** by the client, or a large history converges a page at a time.

## Neon driver constraint

`drizzle-orm/neon-http` **throws unconditionally on `db.transaction()`**, which took every push down
in production. `db.batch([...])` runs the statements in one non-interactive transaction: atomic, but
with no reading results in between. Two rules follow:

- **`db.batch()` for atomicity, everywhere in this repo**, while the client is `neon-http`.
- **`serverUpdatedAt` is always `clock_timestamp()`**, on insert and on conflict, never `now()` or
  `defaultNow()`: in a batch `now()` is one value for every row, and the pull's strict `>` cursor
  then skips everything past the first page, permanently.

## Tombstone purge

A deletion is a row with `deleted = true` and no `data`, so other devices hear about it.
`/api/cron/purge-sync` drops tombstones after 90 days. **The window is a correctness bound, not a
tuning knob**: a device offline for longer keeps the deleted row and can push it back to life. No
device pulls during the pause, so the purge is off through it and for 90 days after
(`tombstonePurgeHeld`).

## What is not synced

| Table             | Why                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `users`           | It carries `plan`: a modified client could grant itself Premium. The plan flows the other way, from `subscription`.            |
| `progress_photos` | It holds local file paths. The images stay on the phone, so **the interface must say so** wherever "cloud backup" implies more. |
| `reminders`       | Its notification ids belong to the device that scheduled them.                                                                 |

## Schema drift

- **Adding a column is safe**: an older device drops keys it doesn't know.
- **Synced column names are a public wire format: add, never rename or drop.** Old rows keep the old
  key forever, and nothing here can interpret `data` to migrate it.

## Failures are silent on the device

The app shows a red line at most, so both routes report to Sentry **before** flattening an error to
`500 sync_failed`: one that isn't reported here is invisible on both sides.

## Before sync resumes

Both sides pause behind their own switch. Before either flips back:

1. **`SYNC_TABLES` gains `water_logs`**: the app's `tables.ts` already lists it, and the first push
   holding a water row would be rejected whole.
2. **The paused answer is still exactly `503 { "error": "sync_paused" }`**: the app reads that code
   as maintenance (quiet, nobody signed out), and any other status as a failure.
3. **`SYNC_RESUMED_ON` is set** in the change that flips `SYNC_PAUSED`: the purge counts its 90 days
   from it, and `lib/sync/paused.test.ts` fails without it.
