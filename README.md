<p align="center">
  <img src="./public/brand/metri-mark.svg" alt="Metri" width="96" height="96" />
</p>

<h1 align="center">Metri Web · metri.info</h1>

<p align="center">
  The open-source web companion to the
  <a href="https://github.com/Ricwolf19/metri">Metri</a> mobile fitness app.
  On the web, Metri <em>is</em> the product: a suite of free, no-account fitness
  calculators plus a bilingual, evidence-based knowledge base — with an optional
  account for saved history, favorites and sync.<br />
  Dark-first, bilingual (EN/ES), SEO-first, installable as a PWA.
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?logo=react" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white" />
  <img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-bef82b?labelColor=18181b" />
</p>

## What is Metri Web?

Metri Web is a fully functional fitness toolkit you can use right now — no
sign-up required. The 17 calculators and the knowledge base are bundled content
that renders without a database, so the core experience works offline and stays
fast. Create an optional account only if you want to **save** results, pin
favorites and sync across devices. It's free and open source.

**Account model at a glance** — nothing here is ever paid:

| | Account | Cost |
| --- | --- | --- |
| Web (this repo) | Optional — calculators and guides are open | Free |
| [Mobile app](https://github.com/Ricwolf19/metri) | Optional — local mode runs the full app on-device, export/import included | Free |
| Premium (cloud sync, backup) | Same account, feature-flagged | Free; a work in progress, not open to requests yet |

One optional account covers both: the mobile app authenticates against this backend, so you
can register at **[metri.info/sign-up](https://metri.info/sign-up)**
([español](https://metri.info/es/registrarse)) and sign straight in on your phone — or skip it
entirely and run the app in local mode; creating the account later keeps everything you logged.

### Your data

The scope is deliberate and it binds this backend too:

- **Export and import are never gated.** Any mobile user — account or not, Premium or not — can
  pull their entire history out as one JSON file and load it back. No feature we ship may put a
  user's own data behind a sign-up or a payment.
- **This server never reads your training data.** Sync stores opaque rows: `lib/sync/store.ts`
  persists `data` as an untouched JSONB blob keyed by `(userId, tableName, rowId)` and never
  inspects the contents. Progress photos and reminders are never uploaded at all.
- **We charge for sync and future add-ons, never for access.** Cloud sync today, a watch app and
  similar later. Nothing that already worked becomes paid, and nothing makes leaving harder.

## Features

- **17 free calculators** — 1RM, TDEE/BMR, macros, body fat, BMI, FFMI,
  hydration, barbell plates, ideal weight, calorie deficit, protein, lean body
  mass, heart-rate zones, waist-to-height, Wilks/DOTS, calories burned and
  lb↔kg conversion. Each
  supports metric/imperial units and a side-by-side **compare mode**. Inputs live
  in the URL, so every result is **shareable** as a link or QR code with a
  dynamic Open Graph share card. Commonly used ones carry a "Popular" marker.
- **Bilingual knowledge base** — ~20 MDX guides across 8 categories
  (getting-started, calculators, nutrition, training, recovery, supplements,
  progress, glossary) with search and a grouped, compact listing.
- **Optional accounts** — email + password or Google/GitHub sign-in (with
  account linking and password reset). Save calculation **history** (explicit
  save), pin **favorites** for calculators and docs, and manage your profile and
  settings. Anonymous usage is never stored in the database.
- **Installable PWA** — works offline, with offline-capable calculators, an
  offline fallback page and an install prompt.
- **Bilingual routing** — English at the root, Spanish under `/es` with
  localized slugs and reciprocal hreflang.
- **Advanced SEO** — server-first rendering, the Metadata API, JSON-LD,
  file-based sitemap/robots/manifest and dynamic OG images.
- **Admin dashboard** — a role-gated `/admin` area: an overview, then one
  analytics tab per source over a shared date range — behavior and funnels
  (PostHog), click/scroll heatmaps drawn over the live page (PostHog), traffic
  (GA4), search and per-URL index coverage (Search Console) and errors (Sentry).

## Tech stack

| Layer                     | Choice                                              |
| ------------------------- | --------------------------------------------------- |
| Framework                 | Next.js 16 (App Router, React 19, Server Components) |
| Language                  | TypeScript (strict)                                 |
| Styling                   | Tailwind CSS v4 (CSS-first `@theme`)                |
| Animation                 | `motion` (LazyMotion + `m`, scoped to `MotionProvider` surfaces) + CSS keyframes; `@number-flow/react` for rolling numbers |
| Icons                     | Iconoir (`@/components/icons` barrel)               |
| Content                   | MDX (`next-mdx-remote`)                              |
| Database                  | Drizzle ORM + Neon (Postgres) — _accounts only_     |
| Auth                      | Better Auth (email + password, Google/GitHub)       |
| Product analytics         | PostHog · GA4 · Vercel Analytics + Speed Insights   |
| Package manager / runner  | Bun                                                 |

The **calculators and docs are bundled static content** — they need no database
and render as static HTML. The DB + auth layer powers accounts, saved history and
favorites, and activates only when configured.

## Quick start

```bash
bun install
cp .env.example .env   # fill in DEV values (all optional for the static site)
bun run dev            # http://localhost:3000
```

The site runs fully without any environment variables; accounts, analytics and
the contact form activate only when their keys are present.

## Key scripts

| Script                    | What it does                                         |
| ------------------------- | ---------------------------------------------------- |
| `bun run dev`             | Dev server (Turbopack)                               |
| `bun run build`           | Production build                                     |
| `bun run verify`          | format + lint + typecheck + tests + circular-deps + build (CI gate) |
| `bun run test`            | Vitest — unit + PGlite integration suites            |
| `bun run knip`            | Dead-code / unused-dependency check                  |
| `bun run db:generate`     | Generate Drizzle migrations from the schema (local)  |
| `bun run db:migrate`      | Apply pending migrations                             |
| `bun run db:status`       | Applied vs pending migrations on the live database   |
| `bun run db:studio`       | Open Drizzle Studio                                  |
| `bun run admin:bootstrap` | Create the first admin user                          |
| `bun run gen:favicons`    | Regenerate favicons/PWA icons                        |

## Environment variables

All configuration is optional — see [`.env.example`](./.env.example) for the full
list and inline docs. In short: `DATABASE_URL` + `BETTER_AUTH_SECRET` enable
accounts, OAuth pairs enable social sign-in, `RESEND_API_KEY` powers contact +
password-reset email, and the `*_POSTHOG_*` / `NEXT_PUBLIC_GA_ID` keys enable
analytics. `RELEASE_WEBHOOK_SECRET` turns on the mobile release webhook
(`POST /api/releases/notify`, which stores the release and emails opted-in users
from `AUTH_FROM_EMAIL`). Copy the file
to `.env` and fill in only what you need.

## Documentation

The sync protocol is documented in [`docs/sync.md`](./docs/sync.md); agent-facing
conventions in [`AGENTS.md`](./AGENTS.md).

## Deploying

Deploys on **Vercel**. Database migrations apply automatically during the build
via `scripts/vercel-migrate.mjs` (wired into the `vercel-build` script), so you
generate migrations locally with `db:generate`, commit them, and the deploy runs
`db:migrate` for you.

## License

Released under the [MIT License](./LICENSE) — © 2026 Ricardo Tapia. You're free
to use, modify and distribute it; just keep the copyright and license notice.
