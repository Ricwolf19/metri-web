# Monthly email (`lib/reports`)

`/api/cron/monthly-report` emails the month that just ended to accounts that opted in. Repo-wide
rules: [root](../../AGENTS.md); sender and unsubscribe:
[account email](../auth/AGENTS.md#email-to-accounts).

- **Opt-in, because it carries body data**: `null` means never asked, and either answer is stored.
- **Never an empty report**: Premium with enough data gets the report and its PDF, everyone else the
  tips edition. Premium short on data waits for the last run of the window, in case the phone syncs
  late.
- **The email body shows changes, never absolute body numbers**; those are in the PDF.
- **Observations are observations, not medical advice**, and every tip restates a guide.
- **`monthly.ts` stays pure**; its thresholds are constants at the top.
- **One `emails.send` per person**: Resend's batch endpoint takes no attachments.
- **Any rerun is safe**: the `monthly_report` row plus the idempotency key.
- **The PDF reads Geist from `node_modules` at runtime**, pinned by `outputFileTracingIncludes` in
  `next.config.ts`: a moved font path only fails on Vercel.
