# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# Metri Web — agent guide

metrifitness.com, the public web companion to the Metri mobile app: open calculators, guides and
libraries, optional accounts, and the APIs the app calls. This file holds what every change must
respect; everything else is behind a pointer. Paths are from this repo's root; one marked **app**
is in the mobile repo, checked out beside this one at `../metri-mobile`.

## Read before touching

| Touching                                                                | Read                                                               |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **anything the app has too** (math, ids, tokens, copy, an API it calls) | [`docs/two-repos.md`](docs/two-repos.md)                           |
| a route, metadata, Open Graph, JSON-LD, `proxy.ts`                      | [`app/AGENTS.md`](app/AGENTS.md)                                   |
| any component                                                           | [`components/AGENTS.md`](components/AGENTS.md)                     |
| the landing, the app tour, the app phones                               | [`components/marketing/AGENTS.md`](components/marketing/AGENTS.md) |
| a calculator, its math, its prefill                                     | [`lib/calculators/AGENTS.md`](lib/calculators/AGENTS.md)           |
| a guide, the glossary, citations, an MDX component                      | [`content/docs/AGENTS.md`](content/docs/AGENTS.md)                 |
| the exercise library, the catalog                                       | [`lib/training/AGENTS.md`](lib/training/AGENTS.md)                 |
| the food library, `/api/foods/*`                                        | [`lib/foods/AGENTS.md`](lib/foods/AGENTS.md)                       |
| the knowledge check                                                     | [`lib/quiz/AGENTS.md`](lib/quiz/AGENTS.md)                         |
| the roadmap                                                             | [`lib/roadmap/AGENTS.md`](lib/roadmap/AGENTS.md)                   |
| sign-up, sign-in, sessions, photos, any email to an account             | [`lib/auth/AGENTS.md`](lib/auth/AGENTS.md)                         |
| `/admin`, its analytics, any `listkit` list                             | [`app/admin/AGENTS.md`](app/admin/AGENTS.md)                       |
| app releases, the Download page, the release email                      | [`lib/releases/AGENTS.md`](lib/releases/AGENTS.md)                 |
| the monthly email and its PDF                                           | [`lib/reports/AGENTS.md`](lib/reports/AGENTS.md)                   |
| sync (`app/api/sync`, `lib/sync`), the purge cron                       | [`docs/sync.md`](docs/sync.md)                                     |
| env vars, storage setup, crons, deploy, browser tests                   | [`docs/development.md`](docs/development.md)                       |
| metri.info, or any change from 2027-05-30 on                            | [`docs/old-domain.md`](docs/old-domain.md)                         |

## Working here

- **Bun** installs and runs scripts (`package.json` lists them); Vercel builds on Node.
- **`bun run verify` is the gate**: CI runs the same.
- **Migrations are authored locally** with `bun run db:generate` and committed; the deploy applies
  them. CI only ever reads `drizzle/`.
- **`cookies()`, `headers()` and route `params` are async**, and Cache Components is on.
- **Analytics, email, storage and the PWA are env-gated**: absent keys switch a layer off, never
  break a page. Bundled content renders with no database.

### Where a fact lives

**The code is the source of truth.** What a module does and why goes in its doc comment, beside
the thing that would make it wrong; numbers, layouts, file lists and prop names stay in the code.
A guide holds only what reading the code can't tell you:

- an **owner's call** (dated), a rule that spans files, a contract with the other repo;
- a **gotcha** that cost an incident, and a pointer to the module or test that holds a rule.

A guide is an `AGENTS.md` beside its code with a sibling `CLAUDE.md` (`@AGENTS.md`), and a row in
the table above. Each fact has one home; everywhere else points. `lib/agent-docs.test.ts` fails on
a pointer that leads nowhere. `README.md` and `README.es.md` are for people: change them together.

## Invariants

### Code

- **Arrow functions everywhere** (ESLint).
- **Design tokens** (`ink-*`, `accent`, `lime-*` in `app/globals.css`), never hex.
- **Dark only**: `:root` is the palette, so a `dark:` or `light:` variant never belongs.
- **i18n**: flat dotted keys, `es.ts` covering every `en.ts` key. Client components use `useT()`;
  Server Components take `locale` from the page and use `createT(locale)`.
- **State** is the URL, a Context provider or a Server Component's fetch; no store library.
- **Icons** come through the `@/components/icons` barrel.

### Data

- **Never call `db.transaction()`**: the neon-http driver throws unconditionally, which took
  production down. Use `db.batch()`.
- **Page-load reads of account data are `GET /api/me/*`** built with `serveOwn`, read through
  `readOwn` (its header says why a server action breaks). Server actions are for a person's
  clicks; catch their rejection.
- **Forms** are react-hook-form: Save disabled until `isDirty`, `reset(values)` after a save,
  `isSubmitting` the only pending flag, server errors through `setError` (`root.server` for the
  form). Live calculators are not forms: their state is the URL.
- **Gate features with `can(plan, feature)`** (`lib/entitlements.ts`), never on the plan's name.
  `subscription` is the billing truth; `user.plan` is a cache no client can write.
- **Stored formats are added to, never renamed**: ids, enum values, synced columns, JSON keys.

### Product

- **Claim only what the app ships** (`APP_FEATURES`, `lib/app-features.ts`). It logs water, but
  only reads steps, active energy and sleep live from Health Connect: never say it tracks them.
- **Premium is a work in progress** (owner's call, 2026-12-01): every surface shows that label,
  and none offers a way to request it. An account that has it keeps it.
- **Sync is paused** (`SYNC_PAUSED`, owner's call, 2026-12-01): surfaces that present the plan
  carry `SyncPausedNote`.
- **Account deletion and privacy requests go through the contact page** (owner's call,
  2026-12-01); GitHub issues are public, so they are for bugs and ideas.
- **The store launch is `appDistribution.status` turning `live`** (`lib/site.ts`): announce it the
  same day from `/admin/social`, whose checklist lights up then. Claim the handles before.
