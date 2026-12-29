# Stay on Neon's HTTP driver, and batch instead of transacting

`drizzle-orm/neon-http` sends one HTTP request per statement: cheap, stateless and a good fit for
serverless functions. It has no interactive transactions, and `db.transaction()` throws. We learned
that when wrapping the sync push in one took every push down in production (2026-08-02). We kept the
driver and moved atomic writes to `db.batch()`, which Neon runs as one non-interactive transaction.

## Considered options

- **`drizzle-orm/neon-serverless` over WebSocket** has real transactions. It is the way out if a
  write ever has to read a result between its statements.

## Consequences

- A write that depends on what it just read needs another design, such as a unique key or a claim row.
- `now()` is one value for a whole batch. [Sync's cursor](../sync.md#neon-driver-constraint) depends
  on that.
