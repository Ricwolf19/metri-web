<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Metri Web — agent guide

metrifitness.com is the public web companion to the Metri mobile app: open calculators and guides, the
knowledge check and the roadmap, optional accounts, and the auth, profile, sync and release APIs
the app calls. `README.md` has the overview, quick start, env vars and deploy.

This file holds what every change must respect. An area with more detail has its own `AGENTS.md`
beside its code, with a sibling `CLAUDE.md` (`@AGENTS.md`) so Claude Code loads it there. Paths
are from this repo's root; a path marked **app** is in the mobile repo, `Ricwolf19/metri-mobile`.

## Map of guides

| Touching                                                           | Read                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| a route, metadata, Open Graph, JSON-LD, `proxy.ts`                 | [`app/AGENTS.md`](app/AGENTS.md)                                   |
| any component: motion, open/close, loading, flows, scrollers, type | [`components/AGENTS.md`](components/AGENTS.md)                     |
| the landing, the app tour, the app phones                          | [`components/marketing/AGENTS.md`](components/marketing/AGENTS.md) |
| a calculator (`lib/calculators`, `components/calculators`)         | [`lib/calculators/AGENTS.md`](lib/calculators/AGENTS.md)           |
| a guide, the glossary, citations, `<AppCallout>`, `<NearbyLinks>`  | [`content/docs/AGENTS.md`](content/docs/AGENTS.md)                 |
| the knowledge check (`lib/quiz`, `components/quiz`)                | [`lib/quiz/AGENTS.md`](lib/quiz/AGENTS.md)                         |
| the exercise library, the catalog (`lib/training`, `components/exercises`) | [`lib/training/AGENTS.md`](lib/training/AGENTS.md)          |
| the food library (`lib/foods`, `components/foods`) | [`lib/foods/AGENTS.md`](lib/foods/AGENTS.md) |
| the roadmap (`lib/roadmap`, `components/roadmap`)                  | [`lib/roadmap/AGENTS.md`](lib/roadmap/AGENTS.md)                   |
| `/admin` and its analytics (`components/admin`, `lib/analytics`)   | [`app/admin/AGENTS.md`](app/admin/AGENTS.md)                       |
| app releases, the Download page, release emails                    | [`lib/releases/AGENTS.md`](lib/releases/AGENTS.md)                 |
| the monthly email and its PDF                                      | [`lib/reports/AGENTS.md`](lib/reports/AGENTS.md)                   |
| sync (`app/api/sync/*`, `lib/sync/*`)                              | [`docs/sync.md`](docs/sync.md)                                     |
| the app's online food search (`app/api/foods/*`, `lib/foods`)      | [`lib/foods/AGENTS.md`](lib/foods/AGENTS.md)                       |
| anything the app has too                                           | [Two repos, one product](#two-repos-one-product), below            |

## Stack

- **Next.js 16** (App Router, React 19, Server Components, Cache Components): `cookies()`,
  `headers()` and route `params` are async, always `await` them. **Bun** for installs and
  scripts (Vercel builds on Node).
- TypeScript strict · Tailwind v4 (CSS-first `@theme`) · `motion` (LazyMotion + `m`, only inside
  a `MotionProvider`) + CSS keyframes · `@number-flow/react` for rolling numbers · Iconoir only
  through the `@/components/icons` barrel, never `iconoir-react` directly.
- Drizzle + Neon (Postgres) + Better Auth for the optional account layer; bundled content
  (calculators, guides) renders without a DB.
- Analytics (PostHog, GA4, Vercel) and the PWA are env-gated: off when their keys are absent.

## Commands

```bash
bun run dev            # dev server (Turbopack)
bun run verify         # bun run ci — format + lint + typecheck + test + circular + build (CI gate)
bun run test           # vitest — unit + PGlite integration suites
bun run test:browsers  # Playwright: every public page × Chromium, Firefox, WebKit, Pixel 7, iPhone 14
bun run db:generate    # author migrations locally, commit them; Vercel migrates on deploy
bun run db:status      # applied vs pending migrations on the live DB (exits 1 on drift)
bun run email:preview  # every email edition and the monthly PDF
bun run admin:bootstrap
```

- **Never generate migrations in CI.** `db:generate` is manual and local, the SQL in `drizzle/`
  is committed, and `scripts/vercel-migrate.mjs` applies it on deploy.
- **`test:browsers`** (not in `verify`) serves a production build on port 3100 with dummy env (no
  real DB, analytics, Sentry upload or auth rate limit) and checks each page in EN and ES: loads,
  throws nothing, logs no error, fits the screen. `--project=webkit` runs one browser; run
  `bunx playwright install` once first. Its WebKit is not Safari: check critical flows on a real
  iPhone before a release.

## Two repos, one product

The app signs in here and shares these contracts; change both sides together (the app's
`AGENTS.md` describes them from its side). Keep the checkouts side by side: `../metri-mobile` from here.

| Contract               | This repo                                                                       | App (`Ricwolf19/metri-mobile`)                                                                    |
| ---------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Sync tables, protocol  | `SYNC_TABLES` in `lib/sync/contract.ts`, `docs/sync.md`                         | `src/features/sync/tables.ts`, `src/features/sync/paused.ts`                               |
| Calculator math        | `lib/calculations`                                                              | `src/features/calculators/math`                                                            |
| Calculator fields, ids | `lib/calculators/configs`, `CALC_IDS`, `CALC_GROUPS`                            | `src/features/calculators/configs`, `TOOL_GROUPS`                                          |
| Plate racks            | `PLATE_SETS` in `lib/calculations/strength.ts`                                  | `src/features/training/plate-math.ts`                                                      |
| Knowledge base         | `content/docs`, glossary, citations, routes, labels                             | `scripts/sync-docs.ts` generates the app's copy                                            |
| Releases, APK or OTA   | `POST /api/releases/notify`, `lib/releases`                                     | `.github/workflows/release.yml`, `release-finish.yml` (manual)                             |
| Update check           | `GET /api/latest-version`                                                       | `src/features/release/useAppUpdate.ts`                                                     |
| Profile                | `GET`/`PUT /api/profile`                                                        | `src/features/auth/profile-sync.ts`                                                        |
| Sign-in                | Better Auth with `expo()` in `lib/auth/server.ts`                               | `src/features/auth/auth-client.ts`                                                         |
| Sign-up rules          | `lib/auth/display-name.ts`, `PASSWORD_LENGTH` in `lib/auth/password.ts`         | `src/features/auth/display-name.ts`, `src/features/auth/credentials.ts`                    |
| Paths the app opens    | `/download`, `/contact`, `/quiz`, `/roadmap`, `/reset-password`, their ES paths | `src/features/beta/links.ts`, `src/app/(auth)/forgot-password.tsx` (keep or redirect them) |
| Design tokens          | `app/globals.css`                                                               | `src/theme/tokens.ts`                                                                      |
| Entitlements           | `lib/entitlements.ts` (`history` is web-only)                                   | `src/features/auth/entitlements.ts`                                                        |
| Muscle model, catalog  | `lib/training/{muscles,muscle-load,catalog}.ts`                                 | `src/features/training/{muscles,muscle-load,exercises.seed}.ts`                            |
| Food catalogue         | `lib/foods/data` (copied by `scripts/sync-foods.ts`), `lib/foods/amounts.ts`, `lib/foods/packaged.ts` | `src/features/nutrition/{foods,fndds,packaged}.data.ts`, `ATTRIBUTION.md`, `portions.ts`, `amounts.ts`, `diary.ts`, `packaged.ts`, `barcode.ts` |
| Exercise library       | `lib/training/{exercise-names,exercise-content,catalog-rest}.ts`                | `src/features/training/{exercise-content,catalog-rest}.ts`                                 |
| Body math, map colours | `lib/body/{sites,weekly,map}.ts`                                                | `src/features/body/{sites,weekly}.ts`, `src/features/training/muscle-colors.ts`            |
| Near you               | `lib/nearby.ts`                                                                 | `src/features/nearby/nearby.ts`                                                            |
| Online food search     | `GET /api/foods/search`, `/api/foods/<fdcId>` (USDA, public), `lib/foods/normalize.ts`, `lib/foods/fixtures/app-*.json` | `src/features/nutrition/online/usda.ts` and its fixtures (copies of `app-*.json`)           |
| Online features policy | "Online features in the app" in `lib/legal/content.ts`                          | "Online features" in `src/features/legal/content.ts`, `src/features/online/features.ts`    |
| Quiz areas             | `lib/quiz/areas.ts`, a stored format here only                                  | none: the in-app quiz was removed on 2026-10-20                                            |

- **A new synced table deploys here first**: the server rejects a whole push that names an
  unknown table. The app paused sync on 2026-12-01 and already lists `water_logs`, which
  `SYNC_TABLES` must gain before sync resumes.
- **The calculator math changes on both sides at once**, or the two quote different numbers for
  the same body ([`lib/calculators/AGENTS.md`](lib/calculators/AGENTS.md)).
- **Stored formats are added to, never renamed**: synced column names, `release.json` keys,
  exercise ids (only custom exercises sync, so the catalog attributes a logged set to muscles).
- **The knowledge base is generated from here**: a new MDX component, a renamed label key or
  export, or a renamed guide the app links breaks the app's generator or tests
  ([`content/docs/AGENTS.md`](content/docs/AGENTS.md)).
- **Claim only what the app ships** (`APP_FEATURES` in `lib/app-features.ts`, the app phones, the
  guides): it logs water, but only reads steps, active energy and sleep from Health Connect live
  and keeps none of them, so never claim it tracks them.

## Invariants

### Code and style

- **Arrow functions everywhere** (ESLint-enforced).
- **Design tokens, never hex** (`ink-*`, `accent`, `lime-*`; `ink-950` stays constant), so the
  site keeps the app's palette.
- **Dark only.** `:root` in `app/globals.css` is the palette: no light scheme, no theme toggle, no
  `data-theme`, never a `dark:` or `light:` variant.
- **Type.** Geist Sans for everything meant to be read (headings, paragraphs, buttons, labels);
  JetBrains Mono (`font-mono`) is the machine voice (nav links, kickers, numbers, badges, tab
  labels, hashes). Never a paragraph or a button in mono. Long-form copy takes `longform` in a
  `max-w-measure` column. Reading text and form fields are never under 16px on phones: iOS zooms
  into a smaller field.
- **i18n.** Flat dotted keys in `lib/i18n/{en,es}.ts`; `es.ts` covers every `en.ts` key. Client
  components use `useT()`; Server Components get `locale` from the page and use `createT(locale)`
  from `lib/i18n/config`.
- **State.** No Zustand or Redux: Server Components fetch directly; client state is URL params
  and Context providers.

### Interface

The components, utilities and numbers behind each rule:
[`components/AGENTS.md`](components/AGENTS.md).

- **Above the fold is CSS-only** (`animate-rise`); below it, `Reveal` inside a `MotionProvider`.
  Never import `motion` (the full component): `LazyMotion` is `strict`.
- **Everything that opens animates in and out, in CSS only** (site chrome sits outside any
  `MotionProvider`), quickly, and instantly under reduced motion.
- **Loading shows the page's own layout in grey** (`components/skeletons`), so nothing jumps when
  the data lands; a waiting button is `Button loading`.
- **The footer stays out of the way**: `main` is at least a screen tall, a flow whose height
  changes sits in `Stage`, and a page with little to say centres itself (`CenteredScreen`).
- **Step flows keep their controls on top** (`FlowBar`, on every step, disabled never hidden), so
  the buttons never move, and fall back to their real intro, so the HTML carries the page.
- **Narrow screens never spill text**: a row of choices stays on one line and scrolls, a `Select`
  value truncates, choice cards wrap.
- **Scrollers fade, never an arrow** (`ScrollHint`), and only while there is more to see.
- **One side navigation** (`components/ui/SideNav.tsx`) and **one site menu model**
  (`components/layout/site-nav.ts`).

### Data and accounts

- **Forms** use react-hook-form: Save stays disabled until `isDirty`, a successful save calls
  `reset(values)` so the same values are never written twice, `isSubmitting` is the only pending
  flag, and server errors go through `setError` (`root.server` for the form, the field
  otherwise). Live calculators are not forms: their state is the URL.
- **Page-load reads are GETs, never server actions** (Sentry METRI-WEB-B). Account data a client
  component reads on mount (prefill, roadmap, favorites) comes from a `GET /api/me/*` handler
  built with `serveOwn` (`lib/account/serve-own.ts`: user from the session, nothing from the
  request, `private, no-store`), read through `readOwn` (`lib/account/read-own.ts`: null on any
  failure, never rejects), and only once `useSession` says someone is signed in. A server action
  is a POST to the page's own URL (a prerendered page answers 405 without its `next-action`
  header), its id changes every deploy, and the client runs actions one at a time: keep them for
  a person's clicks, and catch their rejection (toast or `setError`).
- **Entitlements**: gate with `can(plan, feature)` (`lib/entitlements.ts`), never
  `plan === "premium"`. `subscription` is the billing source of truth; `user.plan` is a
  denormalized cache the client can never write (`input: false`).
- **Premium is a work in progress** (owner's call, 2026-12-01; the app's Plan screen says the
  same): nothing to request yet, and its first test phase is announced later. No surface offers a
  request: the plans section and the account's upsells show a "Work in progress" label, never a
  link; the contact form has no Premium topic, and an older app build's `?topic=premium` opens it
  on the default (`seededTopic`, held by its test). An account that has Premium keeps it.
- **Account deletion and privacy requests go through the contact page only** (owner's call,
  2026-12-01), with the account's email: GitHub issues are public. Issues stay for bugs and ideas.
- **`saveCalculation` requires a session**: no anonymous rows in `calculation_log`; aggregate
  usage goes to PostHog, not the DB.
- **Lists** (admin users, admin calculations, account history) are `listkit` over text SQL with
  `$n` params and a filter-id → column whitelist, never Drizzle objects: how one is built is in
  [`app/admin/AGENTS.md`](app/admin/AGENTS.md#lists).
- **Body & training map** (`/account/body`, `components/body`, `lib/sync/body.ts`): the app's
  Metrics tab, read-only from the sync mirror, Premium only. `lib/body/figure.ts` (path data from
  `react-native-body-highlighter`, MIT, as the app draws) is server-only, passed as a prop. Share
  cards: `/og/body?c=<token>` (numbers only, `lib/body/share.ts`). `/account/body/export` streams
  CSV or a dependency-free `.xlsx` (`lib/exports/xlsx.ts`); "PDF" is print under `@media print`.
- **Photo uploads** (`lib/storage`, a public Backblaze B2 bucket, off without the `B2_*` vars, when
  the picture panel labels them "In development") go through a scope in `STORAGE_SCOPES`
  (`lib/storage/scopes.ts`), which client and server both validate against. Only uploaderkit's
  upload handler is mounted (its remove, view and sign handlers act on any key a client names): a
  photo is removed server-side, by the session's own id (`avatarKey`). The server writes
  `user.image` from the URL the storage built, never one from the client. Every path that deletes a
  user removes their photo, best-effort (`removeAvatar`).

### SEO and routing

SEO is server-first (Metadata API, JSON-LD, file-based sitemap, robots and manifest, dynamic OG).
The helpers, the Open Graph pipeline and what `e2e/smoke.spec.ts` checks:
[`app/AGENTS.md`](app/AGENTS.md).

- **`app/sitemap.ts` stays statically cached** (`"use cache"` + `cacheLife("max")`): a
  per-request sitemap broke Search Console ingestion.
- **An indexable page's `generateMetadata` never reads `searchParams`**: crawlers that run JS get
  dynamic metadata streamed after the HTML, so title and canonical go missing. A Suspense around
  `useSearchParams` renders the real content as its fallback, or the HTML ships without it.
- **Every indexable page sets its own `alternates` and social tags** (`lib/seo/pages.ts`): the
  root canonical is `/`, so a page without them says it duplicates the home page.
- **A page's title never ends in " · Metri"**: the root template appends it (`pageTitle` skips it).
- **Every public page has its own Open Graph card** in its language (`renderOgCard`), held by
  `lib/og/cards.test.ts`.
- **JSON-LD emits one `<script type="application/ld+json">` per node, never one array**: a bare
  array crashes page-scanning browser extensions (`components/seo/JsonLd.tsx`).
- **`proxy.ts` only redirects a `GET` document navigation, never a crawler**: a redirected Server
  Action or RSC fetch gets HTML instead of Flight, and a redirected Googlebot reads an EN URL as a
  redirect to ES. The one exception is the old domain: a page on metri.info moves for good (308) to
  the same path on `siteUrl`, crawlers too, while its API keeps answering for app builds that call
  it (`lib/legacy-domain.ts`). Keep metri.info attached to the project, without a Vercel domain
  redirect: that one would move the API as well.

## The old domain expires on 2027-06-13

metri.info is not renewed (owner's call, 2026-12-03). **Remove it from 2027-05-30**, two weeks
before: once it lapses anyone can register it, and whatever still trusts or calls it would trust
or call them.

- **First, check nothing still calls it**: Vercel's logs for the metri.info host. An app build
  older than the move calls its API, and would send its sign-in to the domain's next owner;
  every build in use must be on an OTA or APK from 2026-12-03 on.
- **No account keeps an `@metri.info` email**, or its password resets reach that owner.
- **Code**: `lib/legacy-domain.ts` and its test, `movedPage` in `proxy.ts` and its tests,
  `LEGACY_ORIGINS` in `trustedOrigins` (`lib/auth/server.ts`), and the old-domain rules here and
  in `app/AGENTS.md`. The `/docs/metri-info` redirect in `next.config.ts` stays: it is a path.
- **Services**: Vercel's domains, the Google OAuth client's metri.info origin and redirect URI,
  the reCAPTCHA key's domains, the Search Console property, Resend if it still lists the domain,
  Porkbun's email forwarding.

## When the app launches

`appDistribution.status` turning `live` (`lib/site.ts`) is the store launch. Announce it on every
social channel the same day: `/admin/social` lights its launch checklist then, and lists the
channels in the order to set them up (Instagram, TikTok and YouTube first; Facebook and a
WhatsApp Channel next). Claim the handles before that day.

## Premium sync

Read [`docs/sync.md`](docs/sync.md) before touching `app/api/sync/*` or `lib/sync/*`: it holds
every sync rule (session-only `userId`, the plan cache, LWW, echo suppression, tombstones). The
two that took production down:

- **Never call `db.transaction()`**: the neon-http driver throws unconditionally. Use `db.batch()`
  (one non-interactive transaction).
- **`serverUpdatedAt` is always `clock_timestamp()`, never `now()` or `defaultNow()`**: in a batch
  `now()` is one value for every row, and the pull's strict `>` cursor then skips rows.
- **Paused since 2026-12-01** (owner's call; sync comes back rebuilt near the Play Store launch).
  `SYNC_PAUSED` in `lib/sync/paused.ts` is the one switch: push and pull answer
  `503 { error: "sync_paused" }` first, before the session or the database. The app reads that
  exact code as a pause, never a refused session or a failure to report, so never change it to a
  401/403/500. Only the bridges are off; routes, contract and store stay compiled and tested
  (`app/api/sync/paused.test.ts`). Surfaces that present the plan carry `SyncPausedNote`, and the
  Terms follow the flag (`lib/legal/content.test.ts`).
- **The tombstone purge is off while paused, and for 90 days after** (`/api/cron/purge-sync`; its
  header says why): no device pulls during the pause, so a purge would drop deletions no device
  saw and bring those rows back on resume. Resuming sets `SYNC_RESUMED_ON` beside the switch,
  which the purge counts its 90 days from (`lib/sync/paused.test.ts` fails without it). Before
  resuming, also ship `water_logs` here ([`docs/sync.md`](docs/sync.md#before-sync-resumes)).

## Auth & email

- **Better Auth callbacks never throw**: email delivery is log-and-continue (`auth.email.send-ok`
  / `send-failed` / `send-skipped` in Vercel logs). "User never got the email" almost always means
  the sender is still Resend's restricted `onboarding@resend.dev`: verify a domain and set
  `AUTH_FROM_EMAIL`.
- **`AUTH_FROM_EMAIL` is the one sender** for everything an account receives (verification,
  reset, release notices, monthly emails); no per-feature from-address (`lib/emails/sender.ts`).
- **Rate limits are hardcoded** in `RATE_LIMITS` (`lib/auth/server.ts`): edit and redeploy, don't
  turn them into env vars. `BETTER_AUTH_RATE_LIMIT_ENABLED=false` is the one env kill-switch. The
  custom rules (sign-up, sign-in, the routes that send email) count in the `rate_limit` table, so
  they hold across instances; every other route counts per instance in memory, and a failed table
  query falls back to memory with a log line, never a 500 (`lib/auth/rate-limit.ts`).
- **Passwords are 8 to 128 characters** (`PASSWORD_LENGTH`, `lib/auth/password.ts`): Better Auth
  and every web field that sets one read it.
- **Map new Better Auth error codes** in `authErrorMessage()` (`lib/auth/errors.ts`); never
  surface `res.error.message` raw (it leaks English into the ES locale).
- **Sign-up is gated in `lib/auth/sign-up-gate.ts`**: reCAPTCHA (action `signup`) for the web; a
  request claiming the app (`expo-origin`, no fetch metadata) skips it but has its own tight
  limit, since a header proves nothing. Names follow `lib/auth/display-name.ts` at sign-up and in
  settings (no links, addresses, markup or invisible characters).
- **The auth emails never carry the user's name**, or the sign-up form relays spam to whoever's
  address a bot types.
- **A provider link never inherits an unproven password** (`lib/auth/ownership.ts`): linking
  Google or GitHub to an unverified, password-only account drops that password, so pre-registering
  someone's address can't take their account over. No provider is in `trustedProviders`, so a
  link also needs Google or GitHub to vouch for the address. A completed reset verifies it.
- **An unconfirmed email sign-up nobody used is deleted after 7 days** by the monthly
  `/api/cron/purge-unverified` (criteria in `lib/auth/unverified.ts`; a new table keyed to a user
  joins its `OWNED_DATA`, which its test enforces). The privacy policy promises it: change both
  together.
- **`/update-user` is off over HTTP** (`disabledPaths`): name and photo change only through the
  settings actions, which validate them (`auth.api` still works server-side).
- **Unsubscribe tokens** are HMACs keyed off `BETTER_AUTH_SECRET`, scoped per list (`EmailList`
  in `lib/emails/unsubscribe.ts`): rotating the secret dead-links every old email. A GET never
  unsubscribes (link scanners); only the page's form or the RFC 8058 POST does.

## Mobile app distribution

`appDistribution` in `lib/site.ts` drives the Download page (`development` | `beta` | `live`).
The tagged GitHub release is the only download source, and a phone-facing control never links a
GitHub asset. A release is an APK or an OTA update (`release.json`'s `kind` and `apkTag`), and its
email goes out once, only for the newest release whose version went up. Pipeline, webhook, the
email guard, `/admin/releases`, `/download/apk` and the release email:
[`lib/releases/AGENTS.md`](lib/releases/AGENTS.md).

## Layout

```
app/            App Router routes (EN at root, ES under /es) + SEO files +
                api/{auth,sync,cron,me,profile,releases,latest-version}
components/     ui, icons (barrel), layout, marketing, calculators, docs, account, admin, auth, …
content/docs/   MDX guides (en/es), also the source of the app's knowledge base
lib/            calculations (pure math) · calculators (registry/configs) · sync · auth · db ·
                i18n · seo · og · analytics · entitlements · quiz · roadmap ·
                releases (app release feed + emails) · reports (monthly email + PDF)
e2e/            Playwright cross-browser smoke (`bun run test:browsers`)
drizzle/        committed migrations
docs/           sync.md (protocol, authoritative)
```
