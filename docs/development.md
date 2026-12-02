# Developing metri.info

The reference behind the README's "For developers". Conventions and invariants live in
[`AGENTS.md`](../AGENTS.md); the Premium sync protocol in [`sync.md`](./sync.md).

## Quick start

You need [Bun](https://bun.sh) (installs and scripts) and Node.js LTS (Vercel builds on Node).

```bash
bun install
cp .env.example .env   # every key is optional for the calculators and guides
bun run dev            # http://localhost:3000 (Turbopack)
```

The calculators and guides are bundled content and render without a database. Accounts,
email, analytics and the admin tabs switch on as their keys are set.

## Scripts

| Script                    | What it does                                                            |
| ------------------------- | ----------------------------------------------------------------------- |
| `bun run dev`             | Dev server (Turbopack)                                                  |
| `bun run build`           | Production build                                                        |
| `bun run verify`          | The CI gate: format, lint, typecheck, tests, circular deps, build       |
| `bun run test`            | Vitest: unit and PGlite integration suites                              |
| `bun run test:browsers`   | Playwright: every public page in EN and ES on five browsers and devices |
| `bun run knip`            | Dead code and unused dependencies                                       |
| `bun run db:generate`     | Generate a Drizzle migration from the schema (local only)               |
| `bun run db:migrate`      | Apply pending migrations                                                |
| `bun run db:status`       | Applied vs pending migrations on the live database (exits 1 on drift)   |
| `bun run db:studio`       | Open Drizzle Studio                                                     |
| `bun run admin:bootstrap` | Create the first admin user                                             |
| `bun run email:preview`   | Render every email (and the monthly PDF) for a look                     |
| `bun run gen:favicons`    | Regenerate the favicons and PWA icons                                   |

## Environment variables

Copy [`.env.example`](../.env.example) to `.env` and fill in only what you need. Set the same keys
in Vercel for production. `NEXT_PUBLIC_*` values are inlined at build time.

| Area            | Keys                                                                                                                            | Without them                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Core            | `NEXT_PUBLIC_APP_URL`, `DATABASE_URL` (Neon, pooled), `BETTER_AUTH_SECRET`                                                      | No accounts, history or favorites                  |
| Social sign-in  | `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID` + `GITHUB_CLIENT_SECRET`, `BETTER_AUTH_TRUSTED_ORIGINS`         | Email and password only                            |
| Email (Resend)  | `RESEND_API_KEY`, `AUTH_FROM_EMAIL`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`                                                   | Links are logged to the console in dev             |
| App releases    | `RELEASE_WEBHOOK_SECRET` (same value in the app repo's secrets), `GITHUB_TOKEN` (optional, server-only)                         | `/api/releases/notify` answers 503; GitHub reads share 60 calls an hour per IP |
| Crons           | `CRON_SECRET`                                                                                                                   | The cron routes refuse every call                  |
| Bot protection  | `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`                                                                        | reCAPTCHA is skipped                               |
| Analytics       | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_GA_ID`                                                                                  | No PostHog or GA4                                  |
| Admin analytics | `POSTHOG_PERSONAL_API_KEY`, `POSTHOG_PROJECT_ID`, `POSTHOG_API_HOST`, `GA4_PROPERTY_ID`, `GA4_CREDENTIALS_JSON`, `GSC_SITE_URL` | Each tab names the key it is missing               |
| Errors (Sentry) | `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN`, `SENTRY_AUTH_TOKEN`, `SENTRY_API_TOKEN`, `SENTRY_API_HOST`                              | No error reporting or source-map upload            |
| Admin bootstrap | `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` (read only by `admin:bootstrap`)                                                  | Defaults; a password is generated and printed once |
| Kill switch     | `BETTER_AUTH_RATE_LIMIT_ENABLED=false`                                                                                          | Auth rate limits stay on                           |

`.env.example` documents its keys inline; `CRON_SECRET`, `ADMIN_NAME` and
`BETTER_AUTH_RATE_LIMIT_ENABLED` are only in this table. On `next dev` without an analytics
source's keys, the admin dashboards show seeded, clearly labelled simulated data.

## Database and migrations

Drizzle over Neon Postgres. The schema is `lib/db/schema.ts`.

1. Change the schema.
2. `bun run db:generate` locally and commit the SQL under `drizzle/`. Never generate in CI.
3. Deploy: `vercel-build` runs `scripts/vercel-migrate.mjs` (which applies pending migrations, or
   skips with a warning when `DATABASE_URL` is unset) before `next build`.

`bun run db:status` compares applied and pending migrations on the live database.

## Tests

- `bun run test`: Vitest, unit tests plus integration suites on PGlite (no database needed).
- `bun run test:browsers`: builds and serves production on port 3100 with a dummy environment (no
  real database, analytics or Sentry upload) and checks every public page in EN and ES on Chromium,
  Firefox, WebKit, a Pixel 7 and an iPhone 14. Run `bunx playwright install` once first. Not part
  of `verify`.

## Deploy

Vercel, from `main`. Two crons in [`vercel.json`](../vercel.json), both guarded by `CRON_SECRET`:

- `/api/cron/purge-sync`, daily: purges sync tombstones older than 90 days. It purges nothing
  while sync is paused and for 90 days after it resumes
  ([`sync.md`](./sync.md#before-sync-resumes)).
- `/api/cron/monthly-report`, days 2 to 4 of each month: the monthly email.

The app's release workflow calls `POST /api/releases/notify` with `RELEASE_WEBHOOK_SECRET`; the
contract is in [AGENTS.md, Mobile app distribution](../AGENTS.md#mobile-app-distribution).

## Screenshots

The README images in [`screenshots/`](./screenshots) come from a local production build served
with the e2e environment from `playwright.config.ts`, captured with Playwright (1440×900 desktop,
390×844 phone at 2×) and saved as WebP.
