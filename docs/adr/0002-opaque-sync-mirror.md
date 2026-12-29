# Mirror synced rows as opaque JSON

The app owns its schema. Instead of a relational copy of every app table, the site stores each
synced row as JSON in one table, keyed by account, table and row, with the last write winning
(2026-07-14). The app can add a column with no migration or deploy here.

## Considered options

- **A relational mirror** would let the site query training data natively, at the price of a
  migration in lockstep with every app change. Add one only for a table the site must query that way.

## Consequences

- The push and pull routes never look inside a row. The account pages, the prefill and the monthly
  email do, through readers in `lib/sync` that guard every field, since nothing here guarantees its
  shape.
- A synced column's name is permanent: old rows keep the old key, and nothing here can migrate them.
- Sync is due to be rebuilt with only the essentials before it resumes (`lib/sync/paused.ts`). Revisit this
  decision then.
