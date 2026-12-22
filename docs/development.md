# Developing metrifitness.com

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
| `bun run storage:check`   | Prove the Backblaze B2 setup for photo uploads                          |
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
| Photo uploads   | `B2_KEY_ID`, `B2_APPLICATION_KEY`, `B2_BUCKET`, `B2_ENDPOINT`, `B2_REGION`, `B2_PUBLIC_URL` (all six, [below](#storage-backblaze-b2)) | Settings offer no "Upload a photo"; the upload route answers 503 |
| Food search     | `FDC_API_KEY` (USDA FoodData Central, a free data.gov key, server-only; `next dev` falls back to `DEMO_KEY`, [`lib/foods`](../lib/foods/AGENTS.md#configuring-it)) | `/api/foods/search` and `/api/foods/<id>` answer 503; the site hides its online section and the app says the search is unavailable |
| Bot protection  | `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY`                                                                        | reCAPTCHA is skipped                               |
| Analytics       | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_GA_ID`                                                                                  | No PostHog or GA4                                  |
| Admin analytics | `POSTHOG_PERSONAL_API_KEY`, `POSTHOG_PROJECT_ID`, `POSTHOG_API_HOST`, `GA4_PROPERTY_ID`, `GA4_CREDENTIALS_JSON`, `GSC_SITE_URL` | Each tab names the key it is missing               |
| Errors (Sentry) | `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN`, `SENTRY_AUTH_TOKEN`, `SENTRY_API_TOKEN`, `SENTRY_API_HOST`, `SENTRY_MOBILE_PROJECT`     | No error reporting or source-map upload            |
| Social drafts   | `ANTHROPIC_API_KEY` (server-only)                                                                                               | `/admin/social` offers no AI draft                 |
| Admin bootstrap | `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` (read only by `admin:bootstrap`)                                                  | Defaults; a password is generated and printed once |
| Kill switch     | `BETTER_AUTH_RATE_LIMIT_ENABLED=false`                                                                                          | Auth rate limits stay on                           |

`.env.example` documents its keys inline; `CRON_SECRET`, `ADMIN_NAME` and
`BETTER_AUTH_RATE_LIMIT_ENABLED` are only in this table. On `next dev` without an analytics
source's keys, the admin dashboards show seeded, clearly labelled simulated data.

## Storage (Backblaze B2)

Profile photos people upload in their account settings live in a public Backblaze B2 bucket,
reached over its S3-compatible API through [`uploaderkit`](https://www.npmjs.com/package/uploaderkit)
(`lib/storage`). Without the six `B2_*` variables uploads are simply off. To turn them on:

1. **Create the bucket** (B2 → Buckets → Create a Bucket): files in bucket **Public**, so a photo
   is served from its URL like a Google or GitHub one. No CORS rules are needed: uploads go
   through the site, and an `<img>` needs none.
2. **Set its lifecycle** (Bucket Settings → Lifecycle Settings) to **Keep only the last version
   of the file**. Each upload overwrites the account's one key (`avatars/<user id>/avatar`), and
   B2 keeps every overwritten and deleted version, billed, until this rule clears it a day later.
3. **Create an application key** (App Keys → Add a New Application Key) restricted to that
   bucket, with **Read and Write** access. B2 shows its `keyID` (`B2_KEY_ID`) and
   `applicationKey` (`B2_APPLICATION_KEY`) once; never use the master key.
4. **Find the endpoint and region** on the bucket's card under Buckets: its **Endpoint** is
   `s3.us-west-004.backblazeb2.com`, so `B2_ENDPOINT=https://s3.us-west-004.backblazeb2.com` and
   `B2_REGION=us-west-004`.
5. **Find the public URL**: upload any file in the web UI, open its details, and take its
   **Friendly URL** up to the bucket's name: `B2_PUBLIC_URL=https://f004.backblazeb2.com/file/<bucket>`
   (a CDN in front of the bucket works too, later).
6. **Prove it**: with the variables in `.env`, run `bun run storage:check`. It puts a 1×1 PNG at
   `healthcheck/<timestamp>.png`, fetches it from `B2_PUBLIC_URL` (200 and `image/png`), and
   deletes it, printing ✓ or ✗ per step with the usual cause of a ✗ (endpoint or region, a
   private bucket, a key without permissions, a refused checksum header). Then set the same six
   variables in Vercel and redeploy.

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

Vercel, from `main`. Three crons in [`vercel.json`](../vercel.json), all guarded by `CRON_SECRET`:

- `/api/cron/purge-sync`, daily: purges sync tombstones older than 90 days. It purges nothing
  while sync is paused and for 90 days after it resumes
  ([`sync.md`](./sync.md#before-sync-resumes)).
- `/api/cron/monthly-report`, days 2 to 4 of each month: the monthly email.
- `/api/cron/purge-unverified`, the 1st of each month: deletes up to 500 email sign-ups whose
  address was never confirmed a week on and that were never used (`lib/auth/unverified.ts`), as
  the privacy policy says.

The app's release workflow calls `POST /api/releases/notify` with `RELEASE_WEBHOOK_SECRET`; the
contract is in [AGENTS.md, Mobile app distribution](../AGENTS.md#mobile-app-distribution).

## Screenshots

The README images in [`screenshots/`](./screenshots) come from a local production build served
with the e2e environment from `playwright.config.ts`, captured with Playwright (1440×900 desktop,
390×844 phone at 2×) and saved as WebP.
