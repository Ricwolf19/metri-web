# Build the operator's messages here, not on Resend Broadcasts

The operator writes to accounts from `/admin`, and the site sends each email through Resend's
sending API (2026-12-22). Resend Broadcasts does this out of the box, but it needs a copy of every
account in its contact list and bills by contact. Keeping the audience here leaves each opt-in with
one home and addresses out of a second store.

## Consequences

- We own what Broadcasts would have handled: claiming each recipient once, resuming a stopped run,
  unsubscribing and scheduling.
- Scheduling is by day, since the Hobby plan runs a cron once a day.
