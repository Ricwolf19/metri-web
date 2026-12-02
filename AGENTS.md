<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

# Metri Web — agent guide

Public web companion to the Metri mobile app: open calculators + docs, optional accounts, and the
premium sync API the mobile app consumes. Overview, quick start, env vars and deploy live in
`README.md`; the sync protocol in `docs/sync.md`.

## Stack

- **Next.js 16** (App Router, React 19, Server Components) — `cookies()`/`headers()`/route `params`
  are async, always `await` them. **Bun** for installs/scripts (Vercel builds on Node).
- TypeScript strict · Tailwind v4 (CSS-first `@theme`) · `motion` (LazyMotion + `m`, loaded only
  inside `MotionProvider` surfaces: landing, download, account) + CSS keyframes ·
  `@number-flow/react` for rolling numbers · Iconoir via the `@/components/icons` barrel (never
  import `iconoir-react` directly).
- Drizzle + Neon (Postgres) + Better Auth power the optional account layer; bundled content
  (calculators, docs) renders without a DB.
- Analytics (PostHog, GA4, Vercel) and PWA are env-gated — off when keys are absent.

## Commands

```bash
bun run dev            # dev server (Turbopack)
bun run verify         # bun run ci — format + lint + typecheck + test + circular + build (CI gate)
bun run test           # vitest — unit + PGlite integration suites
bun run test:browsers  # Playwright: every public page × Chromium, Firefox, WebKit, Pixel 7, iPhone 14
bun run db:generate    # author migrations locally, commit them; Vercel migrates on deploy
bun run db:status      # applied vs pending migrations on the live DB (exits 1 on drift)
bun run admin:bootstrap
```

Never auto-generate migrations in CI — `db:generate` is manual/local, the SQL in `drizzle/` is
committed, `scripts/vercel-migrate.mjs` applies it on deploy.

`test:browsers` builds and serves production on port 3100 with dummy env (no real DB, analytics,
Sentry upload or auth rate limit) and checks each page in EN and ES: loads, throws nothing, logs no
error, fits the screen. `--project=webkit` runs one browser; `bunx playwright install` once first.
It is not part of `verify`. Playwright's WebKit is close to Safari but not Safari, so check
critical flows on a real iPhone before a release.

## Invariants

- **Arrow functions everywhere** (ESLint-enforced). **Design tokens, never hex** (`ink-*`,
  `accent`, `lime-*`; `ink-950` stays constant). Tokens mirror the mobile app 1:1.
- **Dark only.** There is no light scheme, no theme toggle and no `data-theme` attribute —
  `:root` in `globals.css` is the palette; never add `dark:`/`light:` variants.
- **Animation**: hero copy and anything above the fold stay CSS-only (`animate-rise`); the hero's
  only script is the decorative `HeroField` canvas (2D, self-contained in one effect so it restarts
  after React `<Activity>` hides a route — never WebGL). Below-the-fold reveals use
  `Reveal` from `components/motion` inside a `MotionProvider`; never import `motion`
  (the full component) — `LazyMotion` is `strict`. One side navigation: `components/ui/SideNav.tsx`
  (docs, account, admin; an item's `items` are subsections). Section pages open with
  `components/shared/PageHero.tsx`. Glows behind
  centred objects use `.glow-orb` (fades on every side); `.glow-brand` is top-anchored and shows a
  hard edge if its box starts inside the viewport.
- **Open and close**: everything that opens animates in and out, in CSS only (site chrome is on
  every page, outside any `MotionProvider`), and instantly under reduced motion. Radix surfaces
  take the shared `animate-pop` (menus, selects, dialogs, the palette, the nav panel) or
  `animate-fade` (scrims) from `globals.css`, keyed off `data-state`, so Radix keeps them mounted
  for the exit; sheets keep their per-side slides in `components/ui/sheet.tsx`, and a corner card
  (toast, cookie banner, install prompt) leaves with `animate-toast-out`. A `<details>` is
  `Disclosure` (`components/ui/disclosure.tsx`), whose body eases open and shut and which hides
  the browser's marker; turn its chevron with `group-disclosure-open:`, not `group-open:`. Keep
  it quick (about 0.2 s in, a little less out) and on transform and opacity, apart from the
  disclosure's grid row and the desktop menu's frame, which eases to the next panel's size.
- **Loading**: a page or a whole form that is loading shows its skeleton (`components/skeletons`,
  built from `components/ui/Skeleton.tsx`): the page's own layout in grey shapes, so nothing jumps
  when the data lands. This covers every `loading.tsx` and every Suspense fallback, down to a single
  admin card's body (`CardBody`, see Admin analytics); the calculator and contact fallbacks are
  also what the prerendered HTML shows. The knowledge check and the roadmap have no skeleton: their
  fallback is their static intro (`QuizIntro`, `RoadmapIntro`, built from
  `components/shared/FlowIntro.tsx`), so the HTML carries the real page, and the flow renders the
  same intro until it knows the reader's state; only its Start waits (`FlowStartButton`, loading
  until the flow wraps the intro in a ready `FlowStart`). The intro's entrance rises on a wrapper
  outside the Suspense, so the fallback-to-flow swap never replays it. A button that is waiting
  shows `Button loading`: the spinner takes the label's place at the same size.
- **Footer stays out of the way**: `main` is at least a screen tall, a flow whose height changes step
  to step (roadmap, quiz, contact) sits in `components/shared/Stage.tsx` (reserves a full screen,
  so a shorter step never pulls the footer into view), and a page with little to say (404, offline,
  unsubscribe) centres itself in the first screen with `CenteredScreen`.
- **Step flows keep their controls on top**: the knowledge check and the roadmap's questions put
  their progress and Back / Next in `components/shared/FlowBar.tsx`, pinned under the header and
  rendered on every step (disabled, never hidden), so the buttons never move as a step grows or
  shrinks. Never put a flow's Next after the step's content. The flow root carries `data-flow` (a
  9rem focus scroll margin in `globals.css` clears header and bar) and a new step calls
  `rewindFlow`, so it is read from its top.
- **Site menu**: one model, `components/layout/site-nav.ts`: Tools, Learn and App open a panel
  (`DesktopNav`, Radix Navigation Menu, from `md` up) or an accordion in the phone drawer
  (`MobileNav`); the roadmap is a direct link. Contact sits in App; About and GitHub live in the footer
  and the drawer's chips. A new calculator goes in `CALC_GROUPS` (`lib/calculators/groups.ts`, held by its
  test); its menu name is the calculator's `h1`, passed from the root layout so the content module
  never ships to the client. Learn mirrors Tools: a recommended column (glossary, knowledge check),
  then the guides in `FEATURED_DOCS` (`lib/docs/featured.ts`, each held to both locales by its test,
  titles from the docs index via the root layout) and "All guides". `/admin` keeps this menu (an
  Admin badge, no locale switch); its own sections are its sidebar's.
- **Narrow screens never spill text**: a `Segmented` keeps every label on one line: options share
  the width when they fit, otherwise the row scrolls sideways under `ScrollHint`'s fades and the
  chosen option scrolls clear of them (calculator presets also keep one scrolling line under the
  fades); a `Select` value truncates and its list scrolls within the space left; choice cards and
  quiz options wrap (`[overflow-wrap:anywhere]`).
- **Type**: Geist Sans for everything meant to be read — headings, paragraphs, buttons, form
  labels. JetBrains Mono (`font-mono`) is the machine voice — nav links, kickers/eyebrows, section
  numbers, numeric values, badges, tab labels, hashes. Never set a paragraph or a button in mono.
  Long-form copy (guides, calculator explainers, legal) takes `longform` (1.7 line height,
  break-word, hyphens below `sm` by `<html lang>`) on the text itself, inside a `max-w-measure`
  column (34rem ≈ 74 Geist characters; never `ch`, Geist's "0" is 0.66em). Headings balance and
  paragraphs wrap `pretty` from the base layer; reading text and form fields are never under
  16px on phones (iOS zooms into a smaller field), and a long-form h1 steps down to `text-3xl`.
- **Landing** (`components/marketing/Home.tsx`) is five beats and no more: hero, the two link strips
  (`Marquees`), the app tour, the web half (`WebPreview`, calculators + docs in one section) and
  plans with the ownership strip. Don't add a section; extend one. The app tour (`AppTour`) steps
  with scroll at every width (`tour-scroll.ts`, the step and a tab's jump in `useTourStep`):
  below `lg` a stage of tabs, phone and copy (`TourStage`) pins under the header for 70svh per
  step and a tab scrolls to its step; from `lg` the phone pins beside the step cards
  (`TourCards`). Its steps (`TOUR_STEPS`) are the app's four tabs, Train shown as a workout, then
  Guides & tools. The pinned stage is CSS (the `tour-pin` variant: motion allowed, script on,
  40rem tall, equal to `TOUR_PIN_QUERY`); anywhere else the same markup is the tabbed layout.
  Its parallax (the phone drifts and swivels, the glow lags) is transform-only and rests under
  the motion pause and reduced motion.
- **App phones** (`components/marketing/tour`, the landing's app tour and the download page's
  `LivePhone`): live HTML mocks of the mobile app, kept faithful to it (its four tabs in the
  docked tab bar, each tab's title row with the avatar, flask, book and gear, a nested screen's
  fixed top bar with no tab bar, each tab's sections in its order, its tokens) and to its
  changelog's headline features; Guides & tools is a nested screen, never a tab. The avatar's
  sync ring is the app's grey `paused` while the app's `SYNC_PAUSED` holds. A label the app fits
  to its box (`adjustsFontSizeToFit`) takes `fitFont` in a `FIT_BOX`, so the 16rem phone and
  Spanish never clip it; one the app wraps, wraps. One persona
  tells one story on every screen: `demo.ts` holds numbers only, words are `tour.mock.*` (the
  body map's muscle names and view words reuse the account map's `muscle.*` and `body.*` keys,
  which mirror the app); draw with `mock-ui.tsx` inside `PhoneChrome` at about 0.7 px per dp.
  A beat scrolls a screen to a named anchor (`MockScroll`, `data-anchor` on a `Rise` or
  `MockCard`), measured from the layout so it lands at every phone width. The body map's path
  data is server-only (`tourFigure`), handed to the phone as a prop through
  `MockFigureProvider`. The app's nutrition series colours are tokens (`meal-*`, `macro-*`,
  `water` in `globals.css`). Each screen runs one `useBeat` loop from `live.tsx` that plays only
  on screen, unpaused and without reduced motion. The still frame is what the server renders and
  must be complete. Animate with CSS only and snap on beat 0. A loop fits `LivePhone`'s 7.5 s
  per screen. Every top-level card enters with `Rise` and then gets a movement of its own. Every
  phone that moves sits next to a `MotionPauseButton`.
- **i18n**: flat dotted keys in `lib/i18n/{en,es}.ts`; `es.ts` must cover every `en.ts` key.
  `useT()` in client components; Server Components receive `locale` from the page and use
  `createT(locale)` from `lib/i18n/config`.
- **State**: no Zustand/Redux — Server Components fetch directly; client state is URL params +
  Context providers.
- **SEO is server-first**: Metadata API, JSON-LD, file-based sitemap/robots/manifest, dynamic OG.
  `app/sitemap.ts` must stay statically cached (`"use cache"` + `cacheLife("max")`) — a per-request
  sitemap broke GSC ingestion. SEO/analytics playbooks live in the maintainer's private notes.
  Every public page has its own Open Graph card in its language: the segment's `opengraph-image.tsx`
  is one line, `renderOgCard(pageCard | calcCard | docCard)`. `lib/og/cards.ts` says what each card
  holds (a guide its sections and reading time, a calculator its formula, an index what it lists),
  `lib/og/render.tsx` draws it (Geist TTFs from `geist`, traced in `next.config.ts`) inside `"use
  cache"`, so every card is prerendered at build (the guide and calculator ones through their own
  `generateStaticParams`; without the cache, Cache Components renders each on request), and supplies
  the frame, brand and footer the share images (`/og/calc|quiz|body`) are built from. A new page
  gets a card; `cards.test.ts` holds every calculator and guide to one in both languages.
  Two rules the page HTML depends on, both guarded by `e2e/smoke.spec.ts`: an indexable page's
  `generateMetadata` never reads `searchParams` (dynamic metadata is streamed after the HTML to
  crawlers that run JS, Googlebot included, so the title and canonical go missing; shared quiz
  results live on `/quiz/result` for that reason, see `lib/quiz/metadata.ts`), and a Suspense
  around `useSearchParams` renders the real content as its fallback (`DocsIndex`), or the
  prerendered HTML ships without it.
  Every indexable page sets its own `alternates` (the root layout's canonical is `/`, so a page
  without them tells Google it duplicates the home page; the smoke spec checks the canonical is
  the page's own path) and its own social tags through `sectionMetadata`, `routeMetadata` (a page
  in `ROUTES`) or `socialMetadata` (`lib/seo/pages.ts`), or it shares the home page's `og:url`,
  title and X card. The root title template appends " · Metri": a page's own title never ends
  in it, and one that names Metri ("About Metri") goes through `pageTitle`, which skips the
  template (the smoke spec fails on "Metri · Metri").
- **JSON-LD emits one `<script type="application/ld+json">` per node, never one array.** A bare
  array makes `JSON.parse(el.textContent)["@context"]` undefined, which is how page-scanning
  browser extensions crash on our pages (`components/seo/JsonLd.tsx` explains the escaping too).
- **Body & training map** (`/account/body`, `components/body`, `lib/sync/body.ts`): the app's
  Metrics tab read-only from the sync mirror, Premium only. `lib/training/{muscles,muscle-load}.ts`
  and `lib/training/catalog.ts` mirror the app's muscle model and seeded exercise catalog (only
  custom exercises sync, so the catalog is what attributes a logged set to muscles); `lib/body/
  {sites,weekly,map}.ts` mirror the tape sites, the weekly-average math and the map's colours;
  `lib/body/figure.ts` is the figure's SVG path data (from `react-native-body-highlighter`, MIT,
  the library the app draws with), server-only and passed down as a prop. Share cards go through
  `/og/body?c=<token>` (numbers only, `lib/body/share.ts`); exports stream from
  `/account/body/export` as CSV or a dependency-free `.xlsx` (`lib/exports/xlsx.ts`), and "PDF"
  is the browser's print under the `@media print` rules in `globals.css`.
- **Scrollers** wrap in `components/ui/ScrollHint.tsx` (the side nav's phone row, data tables,
  `Segmented`, calculator presets, the admin heatmaps; `axis="y"` for the command list and
  `StickyColumn`): an edge that still has content fades, never an arrow. The fade is a mask on the
  scroller (`.scroll-fade`), on only while there is more to see and lifted under keyboard focus,
  so it needs no background colour. A row of choices stays on one line and scrolls
  (`scrollbar-none`); a ScrollHint root inside a flex item or `auto` grid track gets
  `grid grid-cols-1`, so the row scrolls instead of widening the page.
- **`lib/calculations` is mirrored 1:1 in the mobile app** (`src/features/calculators/math`).
  Same rule as the sync contract: change one, change both, or the two apps quote different
  numbers for the same body. `lib/calculations/{energy,strength}.test.ts` guard this side. The
  plate calculator's racks (`PLATE_SETS`, kg and lb) come from the app's training `plate-math.ts`.
- **Knowledge check** (`lib/quiz`): `areas.ts` and the first sixteen questions of `content.ts` came
  from the app's former `src/features/quiz` (area ids are still a shared contract; the web is the
  quiz's home now). It never moves on by itself: after each answer the explanation stays until the
  reader presses Next. The engine is a full diagnostic: every (area, level) cell is asked
  twice with two different questions (thirty-two in all, `QUIZ_LENGTH`), level by level with the
  areas rotated and the option order shuffled per attempt; a level counts only when both answers
  are right. Results keep the app's `Record<QuizArea, 0..4>` shape and add every miss: the
  browser's localStorage for everyone, `quiz_attempt` for any signed-in account (`can(plan,
  "history")` is the one switch if that ever narrows). It recommends guides, it never locks one.
  Writing rule, held by `content.test.ts`: the right answer must not be the longest option more
  often than chance, and never by a wide margin. The page opens with `QuizIntro` (facts in the hero,
  Start, how it works, the areas and levels it scores); every number in it, the hero and the
  page's metadata comes from the code (`QUIZ_LENGTH`, `QUIZ_MINUTES`, `QUIZ_AREAS`,
  `QUIZ_MAX_LEVEL`), never typed.
  A reader with a last result gets that map with "Take it again" in the intro's place.
- **Calculator inputs**: a field a formula ignores declares `usedWhen` (`lib/calculators/types.ts`;
  TDEE body fat is Katch-McArdle only, Navy hip is women only) and renders disabled with its reason,
  never as an error. Share / Save / Compare sit at the top of the calculator with fixed-width labels
  (`StableLabel`), so nothing above the inputs moves while they change. Signed-in prefill is
  `PREFILL` (field → fact, `lib/calculators/prefill.ts`) over `buildCalcFacts` (`facts.ts`): a
  synced reading beats the profile, the profile beats the user's last saved calculation, and a fact
  only lands if the field accepts it. It is read on load (`loadPrefillFacts`, a page-load read as
  below), only on a fresh visit, and an edit made before it lands wins.
- **Forms** use react-hook-form: Save stays disabled until `isDirty`, a successful save calls
  `reset(values)` so the same values are never written twice, `isSubmitting` is the only pending
  flag, and server errors go through `setError` (`root.server` for the form, the field otherwise).
  Live calculators are not forms: their state is the URL.
- **Page-load reads are GETs, never server actions** (Sentry METRI-WEB-B). Account data a client
  component reads when it mounts (calculator prefill, the roadmap, pinned favorites) comes from a
  `GET /api/me/*` route handler built with `serveOwn` (`lib/account/serve-own.ts`: user from the
  session, nothing in the request, `private, no-store`) through `readOwn` (`lib/account/read-own.ts`), which resolves to null on any failure
  and never rejects. It is sent only once `useSession` (the session the header already reads) says
  someone is signed in, so a visitor sends nothing. A server action is a POST to the page's own
  URL (a prerendered page answers 405 when its `next-action` header doesn't arrive), its id
  changes every deploy, and the client runs actions one at a time: keep them for a person's
  clicks, and catch their rejection (toast or `setError`).
- **Roadmap** (`/roadmap`, `lib/roadmap`): a ten-question diagnostic → `recommend()` (phase, pace,
  block length from the `choosing-your-phase` tables: body fat sets the direction, experience the
  pace, a long diet earns a maintenance block first) → ordered steps in four stages, each linking a
  guide or calculator. Only the person ticks a step: a saved calculation, a quiz attempt or a
  synced weigh-in doesn't mean the step is learned, so nothing the account shows ticks one. The
  test can be retaken at any time and every result
  starts as a draft (`RoadmapStatus` says where it lives): a visitor's lives in localStorage and is
  labelled temporary; a signed-in result lives on the page only (a shared browser never hands one
  person's answers to the next) until the person presses "Keep this plan" (`keepRoadmap`), which
  writes it to the `roadmap` row and moves the plan it replaces into the history. A visitor's plan
  still in the browser at sign-in is offered as that draft, never saved on its own. A failed read is
  never treated as "no plan", or the next save would overwrite it. `parseRoadmap` guards both stores; answers, step ids
  and phases are a stored format, so add values, never rename them. Guides a step links must exist in both
  locales (`ROADMAP_DOCS`). The page opens with `RoadmapIntro`: facts in the hero, Start, how it
  works, and a preview drawn from the code (`PHASES` with their `BLOCK_WEEKS`, `STAGE_OUTLINE`: each
  stage's steps every plan has); the diagnostic opens on its first question. A returning reader's
  plan replaces the intro under the same hero.
- **App tie-ins**: where a guide section or a roadmap step is something the mobile app does, it
  names an id from `APP_FEATURES` (`lib/app-features.ts`, copy in `app.feature.<id>`; claims stay
  true to the app: it logs water, but it only reads steps, active energy and sleep from Health
  Connect live and keeps none of them, so never claim it tracks them). A guide ends that section with
  `<AppCallout feature="…" />` (one per guide, two only for two different features, the same
  features in both locales, held by `lib/docs/app-callouts.test.ts`); a step sets `app` and the
  timeline shows one quiet line under its links until the step is ticked. Both link only to the
  download page. Don't hand-write a `<Callout>` that pitches the app.
- **Near you** (`lib/nearby.ts`, `components/shared/NearbyLinks.tsx`): keyless Google Maps searches
  (gym, dietitian, supplement store, sporting-goods store — the app's places and words) that open
  the Maps app on a phone: no API key, no billing, never a location on our side, and the results
  are Google's, not picks of ours. A guide puts `<NearbyLinks place="…" />` at the end of a
  section the reader acts on in person (one per section and a place once per guide — only
  `training-at-home` has two, the kit's store and the gym — never in a section with an
  `<AppCallout>`, the same places in EN and ES, held by `lib/docs/nearby-links.test.ts`); the
  roadmap's plan card shows `nearbyFor(answers)`. Each click is `nearby_opened { place, surface }`,
  the signal for whether a fuller map is worth building.
- **Glossary** (`lib/glossary/data.ts`, drawn by `GlossaryView` on `/docs/glossary`): one
  bilingual entry per term, its `id` the anchor. A guide links a term where it first explains it
  with `<Term id="…">` (the same terms in EN and ES); `lib/glossary/data.test.ts` holds every id
  to an entry and every `related` guide to both locales. A term the mobile app's glossary also
  defines keeps the app's meaning.
- **Entitlements**: gate with `can(plan, feature)` (`lib/entitlements.ts`), never
  `plan === "premium"`. `subscription` is the billing source of truth; `user.plan` is a denormalized
  cache the client can never write (`input: false`).
- **`saveCalculation` requires a session** — no anonymous rows in `calculation_log`; aggregate usage
  goes to PostHog, not the DB.
- **Admin** (`/admin`) is EN-only and gated by `requireAdmin`. The overview opens with one number
  per upstream (Postgres, PostHog, Sentry, GA4) so a missing key shows there, then first-party
  series, the PostHog traffic calendar and weekday/hour heatmaps (`components/admin/charts`, plain
  SVG, no chart package) and the top lists; every card degrades on its own. Drilldowns are the
  analytics tabs (see Admin analytics below). One model, `components/admin/nav.ts`: `ADMIN_PAGES`
  (each page's kicker, title and description, printed by its `PageHeader` and its `loading.tsx`)
  and `ADMIN_NAV_GROUPS` (groups → sections → subsections: Monitor holds Overview and Analytics →
  Behavior, Heatmaps, Traffic, Search, Errors; Manage holds People → Users, Data → Saved
  calculations and App → Releases). `AdminShell` draws it on the shared `SideNav` in a sticky column from `lg` up and
  behind a "Section › Subsection" sheet button below; the current section opens and is lit, the
  pill marks the subsection, and `SECTION_PARAMS` carries the date window between analytics tabs.
  A new admin feature (rules for the app or the web) is a subsection of the section it belongs to,
  a page entry and a route; never a placeholder. The shell renders only after `requireAdmin`
  passes, inside the layout's Suspense (`AdminShellSkeleton` until then), so the layout never
  blocks prerendering. A page's `loading.tsx` sits next to its `page.tsx`; the overview and
  Behavior live in route groups (`(overview)`, `(behavior)`) so theirs never stands in for a
  sibling under the wrong title. The site header stays public and lean, and the footer and
  launcher stay off (`isChromelessPath`). Admin grids always declare `grid-cols-1` below their
  breakpoint and `Card` is `min-w-0`: an implicit `auto` column grows to its widest child (the
  hour heatmap, a truncated Sentry title) and pushes the whole page past a phone's edge.
- **Lists** (admin users, admin calculations, account history) are `listkit`: a config built with
  `defineListConfig` from `listkit/server` in `lib/lists/*`, a `"use server"` fetcher that runs
  `executeSqlList` (`listkit/sql`) on `lib/lists/pool.ts` with a filter-id → column whitelist, a
  page that seeds the first query with `loadInitialList`, and a client `NextListView`. Filter ids in
  the config ARE the keys of the SQL whitelist. Brand theme/tones live in `lib/lists/theme.ts`;
  `<html class="dark">` is what switches listkit to its dark variants. Never pass Drizzle objects
  to listkit; it speaks text SQL with `$n` params through the pool.

## Premium sync (serves the mobile app)

Read `docs/sync.md` before touching `app/api/sync/*` or `lib/sync/*`. Load-bearing rules:

- **Paused since 2026-12-01** (owner's call: every user's operations sit in one table as rows;
  the app's SQLite gets reshaped first and sync is rebuilt with only the essentials near the Play
  Store launch). `SYNC_PAUSED` in `lib/sync/paused.ts` is the one switch: push and pull answer
  `503 { error: "sync_paused" }` first, before the session or the database — the app reads that
  code as a pause, never a refused session or a failure to report, so never change it to a
  401/403/500. Only the bridges are off; the routes, contract and store stay compiled and
  tested (`app/api/sync/paused.test.ts` runs them with the switch off). The plan is still shown:
  the surfaces that present it (the plans card, the download page's modes, the account's plan
  row, the synced activity and body pages) carry `SyncPausedNote`, and the Terms a paragraph
  that follows the flag (`lib/legal/content.test.ts`). Copy that names Premium sync in passing
  (the download FAQ, empty states, the monthly tips email, three guides) does not follow it yet.
  Flip it to resume.
- **Premium is a work in progress** (owner's call, 2026-12-01, the app's Plan screen says the
  same): nothing to request yet, and its first test phase will be announced and requestable
  later. No surface offers a request: the plans section and the account's upsells show a
  "Work in progress" label, never a link; the contact form has no Premium topic, and an older
  app build's `?topic=premium` link opens it on the default (`seededTopic`, held by its test).
  The Terms say how to join once the test phase opens; an account that has Premium keeps it.

- `userId` always comes from the session, never the payload (cross-tenant guard).
- `plan` is re-read from the DB per call (30s in-memory cache in `guard.ts`;
  `invalidatePlanCache()` is called from the admin plan mutation).
- Every push body goes through `lib/sync/contract.ts` first. `SYNC_TABLES` mirrors the mobile
  repo's `tables.ts` — adding a table means editing both.
- **Never call `db.transaction()`** — the neon-http driver throws unconditionally. Use `db.batch()`
  (one non-interactive transaction). `serverUpdatedAt` is always `clock_timestamp()`, never
  `now()`/`defaultNow()`.
- LWW is strictly newer (`>`); pushes carry a `deviceId` stored as `origin` so pulls exclude a
  device's own writes. Tombstones are purged after 90 days by `/api/cron/purge-sync`
  (`CRON_SECRET`-guarded, daily via `vercel.json`) — EXCEPT while `SYNC_PAUSED`: the cron then
  purges nothing (owner's call, 2026-12-01), because the 90-day window assumes devices keep
  pulling, and purging during a long pause would bring deleted rows back on resume. Resuming
  sync does not resume the purge: it stays off for 90 days after (the cron's header says why).

## Auth & email

- Better Auth callbacks never throw: email delivery is log-and-continue (`auth.email.send-ok` /
  `send-failed` / `send-skipped` events in Vercel logs). "User never got the email" almost always
  means the from-address is still Resend's restricted `onboarding@resend.dev` — verify a domain and
  set `AUTH_FROM_EMAIL`.
- `AUTH_FROM_EMAIL` is the one sender for everything an account receives (verification, reset,
  release notices, monthly emails) — no per-feature from-address (`lib/emails/sender.ts`).
- Rate limits are hardcoded in `RATE_LIMITS` (`lib/auth/server.ts`) — edit + redeploy, don't turn
  them into env vars. `BETTER_AUTH_RATE_LIMIT_ENABLED=false` is the single env kill-switch.
- Map new Better Auth error codes in `authErrorMessage()` (`lib/auth/errors.ts`); never surface
  `res.error.message` raw (leaks English into the ES locale).

## Mobile app distribution

`appDistribution` in `lib/site.ts` drives the Download page (`development` | `beta` | `live`).
Contract with the mobile repo's release workflow (the pipeline itself lives there):

- Every release-please release `metri-v<version>` carries `metri-<version>.apk`,
  `metri-<version>.apk.sha256` and `release.json` =
  `{ version, tag, runtimeVersion, apk, sha256, sizeBytes }`. Asset names and the tag shape are
  load-bearing (`TAG_RE`/`buildRelease` in `lib/releases/github.ts` cross-check all of it).
- The release workflow queues the EAS build and doesn't wait for it. A scheduled job in the mobile
  repo, `release-finish.yml` (every 15 minutes), attaches the files of the build made from the
  tag's exact commit (`release.json` last, so it never names a missing APK), then calls
  `POST /api/releases/notify`, which can be hours after `published_at`. Dispatching it with a tag
  re-attaches and notifies again: the upsert refreshes the manifest and no email repeats. The
  webhook takes `Bearer RELEASE_WEBHOOK_SECRET` and body `{ tag }` (503 while the secret is
  unset). Only the tag is trusted — everything stored is re-read from GitHub.
  It upserts `app_release`, expires the `app-release` cache tag, and emails verified users with
  `user.release_emails` once. The audience is frozen to accounts created at or before
  `published_at`, sent in id order; `notify_cursor` (last accepted user id) is saved after each
  batch, so a replay resumes instead of re-mailing, and the key `release-<tag>-after-<cursor|start>`
  dedupes a batch Resend accepted before the cursor was saved. Batches are paced 600 ms apart (one
  retry on 429); the first failure stops the run. `notified_at` is stamped only when it finished.
- `/admin/releases` (Manage → App → Releases) shows where each release stands, read live (GitHub
  with `no-store`, `app_release` uncached) beside what `getLatestRelease()` serves: the newest five
  `metri-v*` releases, which files are attached, whether `release.json` passes `buildRelease`'s
  check, whether it's stored and how far its email got, as one state from `releaseState`
  (`lib/releases/state.ts`, pure and tested). Its "Sync and send" button is a server action
  (`requireAdminActor`, then `TAG_RE`) that runs the same `notifyRelease`, so verification,
  idempotency and resume are the webhook's; it is disabled, with its reason, until the files are
  complete. The web has no cron for this: the scheduled job or that button finishes a release.
- `getLatestRelease()` (`use cache`, tagged) = newest row by `published_at`, else GitHub's newest
  stable release with a `release.json`. It feeds `GET /api/latest-version` (public, CDN-cached)
  and the Download page, which links the VERSIONED `apkUrl` — never replaced under a download.
- The tagged release is the ONLY download source (the rolling `apk-beta` release is gone). With no
  release known the page links the GitHub releases list. Never `releases/latest/…`: release-please
  creates the release as long before the finisher attaches its APK as Expo's queue takes (1.25.0's
  build took about two hours).
- The Download button and QR point at `/download/apk` (`app/download/apk/route.ts`), which streams
  the versioned GitHub asset with `Content-Type: application/vnd.android.package-archive`, a
  filename and Range passthrough. GitHub serves `application/octet-stream`, and Android's download
  manager stalls at 100% / never offers to install on that type. Never link the GitHub asset URL
  directly from a phone-facing control; keep it as the checksum reference only.
- The release email has ONE button, to the download page, never the APK: email apps open links
  in an embedded WebView where a file download silently does nothing. `DownloadButtons` spots
  that WebView (`; wv)` in the user agent) and offers "Open in Chrome" (an `intent://` link) and
  copy-link instead of a button that can't work. The notes render with `links: false` (no GitHub
  link anywhere in the email) and `versionHeading: false` (the heading already names the version).
- `proxy.ts` (locale detection) only ever redirects a `GET` document navigation: Server Action
  POSTs, RSC fetches and prefetches pass through untouched, or the client receives HTML where it
  expects a Flight payload ("An unexpected response was received from the server"). It never
  redirects a crawler or link-preview bot (`isCrawler`, held by `proxy.test.ts`): Google's
  locale-aware crawling sends `Accept-Language`, and a 307 from an EN URL makes it read as a
  redirect to the ES page.
- Release emails: on by default, one-click opt-out. Unsubscribe tokens are HMACs keyed off
  `BETTER_AUTH_SECRET` (`lib/emails/unsubscribe.ts`); rotating it dead-links old emails. A GET
  never unsubscribes (link scanners) — only the page's form or the RFC 8058 POST does. The mobile
  app reads/writes the flag as `releaseEmails` on `/api/profile`.

## Monthly email

`/api/cron/monthly-report` (`CRON_SECRET`, `0 15 2-4 * *`) emails the month that just ended to
verified accounts with `user.monthly_report_emails = true`. Code lives in `lib/reports`.

- **Opt-in**, because it carries body data: `null` = never answered, and `MonthlyReportPrompt`
  asks once on `/account` and `/account/body`; either answer is stored. The switch lives under
  Notifications. Unsubscribe tokens are scoped per list (`EmailList` in
  `lib/emails/unsubscribe.ts`), so a monthly link can never turn off release emails.
- **Never an empty report.** Premium with enough data (`hasEnoughData`: 4+ sessions, 4+ weigh-ins
  or 14+ food days) gets the report: the email shows the verdict, changes only (never absolute
  body numbers), up to two observations and the next step, with the full PDF attached. Everyone
  else gets the tips edition (`tips.ts`): three rotating tips, a recommendation built from saved
  calculations and the knowledge check, and the latest app version. A Premium account that's
  short on data waits for the day-4 run in case the phone syncs late.
- `monthly.ts` is pure and rule-based on the mirrored `muscle-load`/`weekly` helpers; thresholds
  are constants at its top. Sessions and sets count on the device-local day from
  `training_days`. Observations are worded as observations, not medical advice. Every tip
  restates a guide, and `tips.test.ts` checks each linked guide exists in both languages.
- The PDF is `@react-pdf/renderer` (`pdf.tsx`, same dark tokens as the emails). Its Geist TTFs
  are read from `node_modules/geist` at runtime and pinned by `outputFileTracingIncludes`.
- One `emails.send` per person, because Resend's batch endpoint takes no attachments. Sends are
  paced 600 ms apart, with a 270 s budget, and three failures in a row stop the run. The
  `monthly_report` (user, period) row plus the idempotency key `monthly-<period>-<user>` make any
  rerun safe; a failed person is retried on the next day's run. Preview everything (both
  editions and the PDF) with `bun run email:preview`.

## Admin analytics

`/admin/analytics` is one sidebar subsection per source, all over the same date window: Behavior
(PostHog, `lib/analytics/behavior.ts`), Heatmaps (PostHog, `heatmaps.ts` + `heatmap-queries.ts` + `heat.ts`),
Traffic (GA4, `ga.ts`), Search (Search Console, `search.ts` + `search-console.ts`) and Errors
(Sentry, `errors.ts` + `sentry.ts`). Panels live in `components/admin/analytics`.

- **The window** is `lib/analytics/range.ts`: `?range=7d|30d|90d|365d` or `?from=&to=`, inclusive
  days on `ANALYTICS_TIME_ZONE` (the operator's clock). A page awaits `searchParams`, calls
  `readAnalyticsRequest` (it reads the clock, so never before), renders `RangeBar`, and keys the
  panel by `windowKey`, so a new range mounts fresh card bodies that show their loaders, not stale
  numbers. Sources with less history clamp and say so (heatmaps 90 days, Sentry 90, Search Console
  ends 3 days back on final data).
- **Titles load first.** Page headers, card titles, subtitles, headline labels and their ⓘ are
  static, so they render at once and only the data waits. Panels are not async: they start every
  read and hand the promise down. `SourceCard` (and `Card` + `Await`) wraps only its body in a
  Suspense whose fallback is a `CardBody` shape (`components/skeletons/AdminCardSkeleton.tsx`: the
  9rem chart, a list's `rows`, the calendar's height…), `StatGrid` gives each number its own grey
  value under a live label, and the page-level fallbacks (`AdminSkeleton`, every `loading.tsx`)
  print the page's real header over grey frames. A heavier card passes `fallback` (the heatmap's
  preview) or `lead` (its stat row).
- **Every card is a `SourceCard`**: not configured → which keys to set (nothing is awaited); `null`
  → the source didn't answer; empty → nothing in the range. Readers keep that contract: null only
  on failure, `[]` for an answer with no rows. Each tab opens with `SourceNotice`: one connect card
  when its source is off (and nothing else), a banner when it's simulated.
- **Every card and headline number explains itself**: `info="<page>.<id>"` on `SourceCard`, `Card`,
  each `StatGrid` stat and the overview's pulses draws an ⓘ (`InfoHint`: hover or keyboard focus
  shows the one-line summary in a Radix tooltip, a click or tap opens a dialog with What it shows /
  How it's calculated / Why it matters / How to read it / Example; the dialog mounts on first open).
  The copy is `lib/analytics/explainers/` (server-only, one file per page, resolved by `InfoTitle`
  so the registry never ships to the browser). "How it's calculated" says what our reader really
  computes (query, window, clock, limits, what's left out), so changing a reader or a window means
  changing its entry. `explainers.test.ts` holds every entry to one sentence of summary and five
  short sections; `components/admin/explainers-usage.test.ts` holds every card to an entry and
  every entry to a card.
- **Simulated mode** (`lib/analytics/simulate.ts`): on `next dev` without a source's keys, every
  reader of that source answers with seeded made-up data in the live shapes, and every card and
  pulse says "Simulated". `sourceMode()` is the one switch; `simulating()` only ever returns true
  when `NODE_ENV === "development"`, so a deployed or test build never invents a number. Values are
  seeded per metric and day, so ranges agree with each other and totals match their trends. A new
  reader gets a simulator next to the others, checked first (`if (simulated()) return sim…`).
- **HogQL never holds request data.** Windows, types, viewport bounds and URL patterns go in
  `runHogQL`'s `values` as `{name}`; only code constants are inlined (`lit`). Instants are bound in
  UTC with a trailing `Z`. `behavior.test.ts` checks it. PostHog runs at most three queries at once
  (`createLimiter`), and `createApiClient` retries a 429 once.
- **Heatmaps** read PostHog's `heatmaps` table in HogQL (the `query:read` key, no extra scope): x as
  a share of the viewport width, y in CSS px, devices filtered on the stored `viewport_width` (CSS
  px / 16). Capture needs `enable_heatmaps` and `capture_dead_clicks` in `PostHogProvider`, cookie
  consent, and heatmaps switched on in the PostHog project settings. The preview is a same-origin
  iframe of the live English page in the admin's own session, scaled, with the heat drawn on a
  canvas over it (`components/admin/heatmaps`). Two things keep it honest: a framed page reads
  consent as declined (`readConsent`), so the preview never tracks the admin or shows the banner;
  and nothing may send `X-Frame-Options: DENY` or `frame-ancestors 'none'` for public pages
  (`SAMEORIGIN` / `'self'` is fine), or the preview falls back to a blank sheet.
- **Search Console** uses the GA4 service account (`GA4_CREDENTIALS_JSON`, added as a user on the
  property) and `GSC_SITE_URL`. It caches with `use cache: remote`, never `fetch`'s data cache: the
  hourly access token is part of a fetch cache key, which would re-inspect every sitemap URL each
  hour. Index coverage runs URL Inspection on every sitemap URL, once a day per URL (quota 2,000 a
  day per property), five at a time; a failure throws inside the cache scope so it is never cached.
  Page URLs print through `pageLabel`: a path (query and `#fragment` kept) on the canonical origin,
  the host on any other (`www.`, `http://`), never merged, since Google reports each as its own URL.
- **GA4** goes through the gRPC SDK, so its reads cache with `use cache` + `cacheTag(metrics.ga)`.
  **Sentry** counts `outcome=accepted` error events and filters org endpoints by numeric project id.

## Layout

```
app/            App Router routes (EN at root, ES under /es) + SEO files +
                api/{auth,sync,cron,profile,releases,latest-version}
components/     ui, icons (barrel), layout, marketing, calculators, docs, account, admin, auth, …
content/docs/   MDX knowledge base (en/es)
lib/            calculations (pure math) · calculators (registry/configs) · sync · auth · db ·
                i18n · seo · analytics · entitlements · releases (mobile release feed + emails) ·
                reports (monthly email + PDF)
e2e/            Playwright cross-browser smoke (`bun run test:browsers`)
drizzle/        committed migrations
docs/           sync.md (protocol, authoritative)
```
