# Monthly email (`lib/reports`) — agent guide

The monthly email and its PDF. Repo-wide rules, including the one sender and unsubscribe tokens:
[root `AGENTS.md`](../../AGENTS.md).

`/api/cron/monthly-report` (`CRON_SECRET`, `0 15 2-4 * *` in `vercel.json`) emails the month that
just ended to verified accounts with `user.monthly_report_emails = true`.

- **Opt-in, because it carries body data.** `null` means never answered: `MonthlyReportPrompt`
  asks once on `/account` and `/account/body`, and either answer is stored. The switch lives under
  Notifications. Unsubscribe tokens are scoped per list (`EmailList` in
  `lib/emails/unsubscribe.ts`), so a monthly link can never turn off release emails.
- **Never an empty report.** Premium with enough data (`hasEnoughData`: 4+ sessions, 4+ weigh-ins
  or 14+ food days) gets the report: the email shows the verdict, changes only (never absolute
  body numbers), up to two observations and the next step, with the full PDF attached.
- **Everyone else gets the tips edition** (`tips.ts`): three rotating tips, a recommendation built
  from saved calculations and the knowledge check, and the latest app version.
- **A Premium account that's short on data waits** for the day-4 run, in case the phone syncs
  late.
- **`monthly.ts` is pure and rule-based** on the mirrored `muscle-load` and `weekly` helpers;
  thresholds are constants at its top. Sessions and sets count on the device-local day from
  `training_days`.
- **Observations are worded as observations, not medical advice.**
- **Every tip restates a guide**, and `tips.test.ts` checks each linked guide exists in both
  languages.
- **The PDF is `@react-pdf/renderer`** (`pdf.tsx`, the same dark tokens as the emails). Its Geist
  TTFs are read from `node_modules/geist` at runtime and pinned by `outputFileTracingIncludes`
  (`next.config.ts`).
- **One `emails.send` per person**, because Resend's batch endpoint takes no attachments. Sends
  are paced 600 ms apart, with a 270 s budget, and three failures in a row stop the run.
- **Any rerun is safe**: the `monthly_report` (user, period) row plus the idempotency key
  `monthly-<period>-<user>`. A failed person is retried on the next day's run.
- **Preview everything** (both editions and the PDF) with `bun run email:preview`.
