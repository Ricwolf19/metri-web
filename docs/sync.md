# Premium sync, server side

The web half of the app's sync: `app/api/sync` over one mirror table, `sync_row`. The rules live in
the headers of `lib/sync` (`contract.ts`, `guard.ts`, `store.ts`) and hold whatever the client sends.
The mobile half is app `docs/sync.md`.

**Paused since 2026-12-01** (owner's call; it returns rebuilt, near the Play Store launch).
`SYNC_PAUSED` in `lib/sync/paused.ts` is this side's one switch, and its header says what stays on.

## Changing what syncs

- **A new table deploys here before the app that writes it**: one table missing from `SYNC_TABLES`
  fails the app's whole push.
- **A new column needs nothing here, and its name is permanent**: the payload is
  [opaque JSON](adr/0002-opaque-sync-mirror.md), and old rows keep the old key forever.
- **Whatever reads a row guards every field** (`lib/sync/rows.ts`): the account pages, the prefill
  and the monthly email do.
- **Progress photos never sync**, so any surface where "cloud backup" implies more must say so.

## Neon driver constraint

`db.transaction()` throws on this driver ([why we stay on it](adr/0001-neon-http-driver.md)), so a
push is one `db.batch()`. There `now()` is one value for every row, and the pull cursor would skip
rows for good: `serverUpdatedAt` is always written with `clock_timestamp()`.

## Before sync resumes

Both sides pause behind their own switch. This one flips first, and before it does:

1. **`SYNC_TABLES` gains `water_logs`**: the app's `tables.ts` already lists it, so the first push
   holding a water row would be rejected whole.
2. **The paused answer is still exactly `503 { "error": "sync_paused" }`**: the app reads that code
   as maintenance, and any other as a failure.
3. **`SYNC_RESUMED_ON` is set** in the same change: the tombstone purge stays off for 90 days from
   it, or deleted rows come back to life.
4. **A free session reads as one**: the app writes `free-session` in both parent ids of such a
   `workout_logs` row, and no row has that id. `lib/sync/views.ts` leaves its name null today.
