# Developing metrifitness.com

Setup and operations: what a person does outside the code. Conventions live in
[`AGENTS.md`](../AGENTS.md).

## Quick start

You need [Bun](https://bun.sh) (installs and scripts) and Node.js LTS (Vercel builds on Node).

```bash
bun install
cp .env.example .env   # every key is optional for the calculators and guides
bun run dev            # http://localhost:3000
bun run verify         # the CI gate
```

`package.json` lists every script. [`.env.example`](../.env.example) documents every variable and
what is off without it; set the same keys in Vercel for production. `NEXT_PUBLIC_*` values are
inlined at build time. On `next dev` without an analytics source's keys, the admin dashboards show
seeded data labelled "Simulated".

## Storage (Backblaze B2)

Profile photos live in a public Backblaze B2 bucket, reached over its S3-compatible API. Without the
six `B2_*` variables uploads are off. To turn them on:

1. **Create the bucket** (B2 → Buckets → Create a Bucket) with files **Public**. No CORS rules are
   needed: uploads go through the site.
2. **Set its lifecycle** (Bucket Settings → Lifecycle Settings) to **Keep only the last version of
   the file**. Each upload overwrites the account's one key, and B2 bills every overwritten version
   until this rule clears it.
3. **Create an application key** (App Keys → Add a New Application Key) restricted to that bucket,
   with **Read and Write** access. B2 shows its `keyID` and `applicationKey` once; the master key
   never goes here.
4. **Find the endpoint and region** on the bucket's card: an **Endpoint** of
   `s3.us-west-004.backblazeb2.com` means `B2_ENDPOINT=https://s3.us-west-004.backblazeb2.com` and
   `B2_REGION=us-west-004`.
5. **Find the public URL**: upload any file in the web UI, open its details, and take its **Friendly
   URL** up to the bucket's name: `B2_PUBLIC_URL=https://f004.backblazeb2.com/file/<bucket>`.
6. **Prove it**: `bun run storage:check` uploads, fetches and deletes a test image, and names the
   usual cause of each ✗. Every step prints ✓ before the same six variables go to Vercel.

## Database and migrations

Drizzle over Neon Postgres; the schema is `lib/db/schema.ts`.

1. Change the schema.
2. Run `bun run db:generate` locally and commit the SQL under `drizzle/`.
3. Deploy: `scripts/vercel-migrate.mjs` applies what is pending before the build.

`bun run db:status` compares applied and pending migrations on the live database.

## Browser tests

`bun run test:browsers` builds and serves production with a dummy environment and checks every
public page in EN and ES across the browsers in `playwright.config.ts`. It is not part of `verify`.
Run `bunx playwright install` once first; `--project=webkit` runs one browser. Its WebKit is not
Safari: check critical flows on a real iPhone before a release.

## Deploy

Vercel, from `main`. The crons are in [`vercel.json`](../vercel.json), all guarded by `CRON_SECRET`;
each route's header says what it does. The app's release workflow calls the site with
`RELEASE_WEBHOOK_SECRET` ([releases](../lib/releases/AGENTS.md)).

## Screenshots

The README images in [`screenshots/`](./screenshots) are captured with Playwright from a local
production build served with the environment in `playwright.config.ts` (1440×900 desktop, 390×844
phone at 2×), saved as WebP.
