# Admin (`/admin`) — agent guide

The operator's console: `app/admin`, `components/admin` and `lib/analytics`, plus the `listkit`
lists (`lib/lists`), which the account history shares. Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md). The Releases page's pipeline:
[`lib/releases/AGENTS.md`](../../lib/releases/AGENTS.md).

## Shell

- **EN-only, gated by `requireAdmin`.** A dashboard: no public header, footer or search corner
  (`isChromelessPath`); the admin's shell is the whole frame.
- **One model, `components/admin/nav.ts`**: `ADMIN_PAGES` (each page's kicker, title and
  description, printed by its `PageHeader` and its `loading.tsx`) and `ADMIN_NAV_GROUPS` (groups →
  sections → subsections). Monitor holds Overview and Analytics → Behavior, Heatmaps, Traffic,
  Search, Errors; Manage holds People → Users, Data → Saved calculations, App → Releases and
  Outreach → Social.
- **`AdminShell` draws it on the shared `SideNav`.** From `lg` up a sidebar the screen's height
  on its left edge (sticky, its sections scrolling on their own): the logo and the Admin badge
  (→ `/admin`), the groups, then Search (the ⌘K palette, `searchTrigger`), Back to site and the
  admin (`UserMenu variant="row"`, so sign-out stays one place), all in `AdminSidebar`. Below `lg`
  a slim sticky bar: the logo and a "Section › Subsection" button (truncating) that opens the same
  `AdminSidebar` in a left sheet, closed by any link. The current section opens and is lit, the
  pill marks the subsection, and `SECTION_PARAMS` carries the date window between analytics tabs.
- **From `lg` up the sidebar collapses to a 4.5rem icon rail** (the foot's first row, or ⌘B /
  Ctrl+B outside a field; the button has `aria-expanded`). In the rail: the logo's mark, each
  section's icon named in a tooltip (tooltips only there), the current one lit under the pill, group
  labels as hairlines that keep their height (icons never move up or down), and the foot as icons.
  A section with several subsections (Analytics) opens them in a flyout menu to its right, so each
  tab stays one click away without expanding; a single-page section stays a link.
- **The choice is the `admin-sidebar` cookie** (`components/admin/shell.ts`, path `/admin`), read
  by `AdminShell` on the server (the shell is per request behind the gate), so the first paint is
  right. `AdminFrame` writes it to `data-rail` and every rail style is the `rail:` variant
  (`globals.css`), so nothing waits for JS. No cookie is `auto`: the rail between `lg` and `xl`
  (a 16rem column leaves a 1024 px page about 690 px, four stat cards of 160 px), the full sidebar
  from `xl`; a toggle stores the explicit opposite of what is on screen. The width eases in 0.2 s
  (instant under reduced motion) and the page column, `flex-1`, takes the freed room. The sheet's
  copy is portaled outside `data-rail`, so phones never get the rail.
- **The page column** is `min-w-0`, framed by `ADMIN_PAGE_FRAME` (`max-w-7xl`), and is the skip
  link's target (`CONTENT_ID`), so Tab skips the sidebar. `AdminShellSkeleton` mirrors the
  sidebar (rail or full: it is prerendered, so `SkeletonRailFrame` reads the cookie in the
  browser, `auto` until hydration on a full load), the bar and the frame; the header's Suspense placeholder hides under the shell
  (`data-admin-shell`, `globals.css`), so a request-time route never shows a gap.
- **A new admin feature** (rules for the app or the web) is a subsection of the section it belongs
  to, a page entry and a route; never a placeholder.
- **The shell renders only after `requireAdmin` passes**, inside the layout's Suspense
  (`AdminShellSkeleton` until then), so the layout never blocks prerendering.
- **Every page checks `requireAdmin` again before it reads anything.** A client navigation
  between admin pages fetches only the page segment, so the layout's gate doesn't run for it
  (Next's partial rendering), and a hand-made request can claim the layout is already there. The
  analytics pages check through `readAnalyticsRequest`, the overview and releases chain it before
  their reads, the lists and the user page await it first. `app/admin/admin-gate.test.ts` fails
  for a page that doesn't.
- **A page's `loading.tsx` sits next to its `page.tsx`.** The overview and Behavior live in route
  groups (`(overview)`, `(behavior)`), so their loaders never stand in for a sibling under the
  wrong title.
- **Admin grids always declare `grid-cols-1` below their breakpoint, and `Card` is `min-w-0`**: an
  implicit `auto` column grows to its widest child (the hour heatmap, a truncated Sentry title)
  and pushes the whole page past a phone's edge.

## Overview

- **It opens with one number per upstream** (Postgres, PostHog, Sentry, GA4), so a missing key
  shows there; then first-party series, the PostHog traffic calendar and weekday/hour heatmaps
  (`components/admin/charts`: plain SVG, no chart package) and the top lists.
- **Every card degrades on its own.** Drilldowns are the analytics tabs.

## Analytics

`/admin/analytics` is one sidebar subsection per source, all over the same date window: Behavior
(PostHog, `lib/analytics/behavior.ts`), Heatmaps (PostHog, `heatmaps.ts`, `heatmap-queries.ts`,
`heat.ts`), Traffic (GA4, `ga.ts`), Search (Search Console, `search.ts`, `search-console.ts`) and
Errors (Sentry, the website's and the app's projects, `errors.ts`, `sentry.ts`), all in
`lib/analytics`. Panels live in `components/admin/analytics`.

- **The window** is `lib/analytics/range.ts`: `?range=7d|30d|90d|365d` or `?from=&to=`, inclusive
  days on `ANALYTICS_TIME_ZONE` (the operator's clock). A page awaits `searchParams`, calls
  `readAnalyticsRequest` (it reads the clock, so never before), renders `RangeBar`, and keys the
  panel by `windowKey`, so a new range mounts fresh card bodies that show their loaders, not stale
  numbers. Sources with less history clamp and say so (heatmaps 90 days, Sentry 90, Search
  Console ends 3 days back on final data).
- **Titles load first.** Page headers, card titles, subtitles, headline labels and their ⓘ are
  static, so they render at once and only the data waits. Panels are not async: they start every
  read and hand the promise down.
- **Only a card's body waits.** `SourceCard` (and `Card` + `Await`) wraps only its body in a
  Suspense whose fallback is a `CardBody` shape (`components/skeletons/AdminCardSkeleton.tsx`: the
  9rem chart, a list's `rows`, the calendar's height…). `StatGrid` gives each number its own grey
  value under a live label, and the page-level fallbacks (`AdminSkeleton`, every `loading.tsx`)
  print the page's real header over grey frames. A heavier card passes `fallback` (the heatmap's
  preview) or `lead` (its stat row).
- **Every card is a `SourceCard`**: not configured → which keys to set (nothing is awaited);
  `null` → the source didn't answer; empty → nothing in the range. Readers keep that contract:
  null only on failure, `[]` for an answer with no rows. Each tab opens with `SourceNotice`: one
  connect card when its source is off (and nothing else), a banner when it's simulated.
- **Every card and headline number explains itself**: `info="<page>.<id>"` on `SourceCard`,
  `Card`, each `StatGrid` stat and the overview's pulses draws an ⓘ (`InfoHint`: hover or keyboard
  focus shows the one-line summary in a Radix tooltip; a click or tap opens a dialog with What it
  shows / How it's calculated / Why it matters / How to read it / Example; the dialog mounts on
  first open).
- **The explainer copy** is `lib/analytics/explainers/` (server-only, one file per page, resolved
  by `InfoTitle` so the registry never ships to the browser). "How it's calculated" says what our
  reader really computes (query, window, clock, limits, what's left out), so changing a reader or
  a window means changing its entry. `explainers.test.ts` holds every entry to one sentence of
  summary and five short sections; `components/admin/explainers-usage.test.ts` holds every card to
  an entry and every entry to a card.
- **Simulated mode** (`lib/analytics/simulate.ts`): on `next dev` without a source's keys, every
  reader of that source answers with seeded made-up data in the live shapes, and every card and
  pulse says "Simulated". `sourceMode()` is the one switch; `simulating()` only ever returns true
  when `NODE_ENV === "development"`, so a deployed or test build never invents a number. Values
  are seeded per metric and day, so ranges agree with each other and totals match their trends. A
  new reader gets a simulator next to the others, checked first (`if (simulated()) return sim…`).
- **HogQL never holds request data.** Windows, types, viewport bounds and URL patterns go in
  `runHogQL`'s `values` as `{name}`; only code constants are inlined (`lit`). Instants are bound in
  UTC with a trailing `Z`. `behavior.test.ts` checks it. PostHog runs at most three queries at
  once (`createLimiter`), and `createApiClient` retries a 429 once.
- **Heatmaps** read PostHog's `heatmaps` table in HogQL (the `query:read` key, no extra scope): x
  as a share of the viewport width, y in CSS px, devices filtered on the stored `viewport_width`
  (CSS px / 16). Capture needs `enable_heatmaps` and `capture_dead_clicks` in `PostHogProvider`,
  cookie consent, and heatmaps switched on in the PostHog project settings.
- **The heatmap preview** is a same-origin iframe of the live English page in the admin's own
  session, scaled, with the heat drawn on a canvas over it (`components/admin/heatmaps`). Two
  things keep it honest: a framed page reads consent as declined (`readConsent`), so the preview
  never tracks the admin or shows the banner; and nothing may send `X-Frame-Options: DENY` or
  `frame-ancestors 'none'` for public pages (`SAMEORIGIN` / `'self'` is fine), or the preview
  falls back to a blank sheet.
- **Search Console** uses the GA4 service account (`GA4_CREDENTIALS_JSON`, added as a user on the
  property) and `GSC_SITE_URL`. It caches with `use cache: remote`, never `fetch`'s data cache:
  the hourly access token is part of a fetch cache key, which would re-inspect every sitemap URL
  each hour.
- **Index coverage** runs URL Inspection on every sitemap URL, once a day per URL (quota 2,000 a
  day per property), five at a time; a failure throws inside the cache scope so it is never
  cached.
- **Page URLs print through `pageLabel`**: a path (query and `#fragment` kept) on the canonical
  origin, the host on any other (`www.`, `http://`), never merged, since Google reports each as
  its own URL.
- **GA4** goes through the gRPC SDK, so its reads cache with `use cache` + `cacheTag(metrics.ga)`.
- **Sentry** counts `outcome=accepted` error events and filters org endpoints by numeric project
  id.
- **Sentry reads two projects with one token**: the website (`SENTRY_PROJECT`, default
  `javascript-nextjs`) and the mobile app (`SENTRY_MOBILE_PROJECT`, default `metri-mobile`, the
  app's `app.json`), in `SENTRY_ORG` (default `metri-ku`). `SENTRY_API_TOKEN` must read both;
  "configured" still means the token alone. Every reader takes a `SentryProject` (`web` |
  `app`, `lib/analytics/errors.ts`); the `…All` readers read both at once and return null only
  when neither answered, so a project the token can't see reads as one that didn't answer and
  never blanks the other.
- **The Errors tab shows both at once, no switch in the URL**: each project's 24-hour and 14-day
  numbers side by side, errors per day with a Both / Web / App tab (`TrendTabs`, client-side),
  the unresolved issues of both in one list (each row tagged by `ProjectTag`), then one labelled
  breakdown section per project, since they break along different lines (web: release, route,
  browser, system; app: version `1.28.0 (34)`, system version, device model, level where
  `fatal` is a crash). A combined card names a project that didn't answer under its body
  (`MissingProjects`); a per-project card says so through `SourceCard`'s `unavailable`. The
  overview's error pulse sums both with a "Web 4 · App 2" hint, and its Top issues merges both.

## Lists

Admin users, admin calculations and the account history are `listkit` lists:

- **A config** built with `defineListConfig` from `listkit/server` in `lib/lists/*`.
- **A `"use server"` fetcher** that runs `executeSqlList` (`listkit/sql`) on `lib/lists/pool.ts`
  with a filter-id → column whitelist. The filter ids in the config ARE the whitelist's keys.
- **A page** that seeds the first query with `loadInitialList`, and a client `NextListView`.
- **Brand theme and tones** live in `lib/lists/theme.ts`; `<html class="dark">` is what switches
  listkit to its dark variants.
- **Never pass Drizzle objects to listkit**: it speaks text SQL with `$n` params through the pool.

## Users

`/admin/users` tells real people from scripts at a glance; `/admin/users/[id]` shows one account
in full. Read-only apart from the list's existing Premium toggle and delete.

- **One `FROM` for both** (`USERS_FROM`, `lib/lists/users-sql.ts`): `"user" u` with every
  per-user aggregate as a `LEFT JOIN LATERAL` (sessions, agents, sign-in methods, accounts on
  the same IPs, activity across the app tables, the sign-up burst), so a page and its count are
  one statement each, and filters and sorts reach the aggregates (`USER_FIELDS`, `USER_SORT`).
  The detail page selects the same row plus JSON lists (`lib/lists/user-detail.ts`), so the two
  never disagree. Only code constants are inlined; request values go through listkit's `$n`.
- **Never select a secret**: session tokens, `verification.identifier` (it holds the link's
  token), password hashes and OAuth tokens stay in the database. The PGlite suite checks it.
- **Signals are hints, never verdicts** (`userSignals`, `lib/lists/user-facts.ts`): each label
  is neutral and its hint says what innocent thing looks the same. Every signal has a SQL twin
  (`SIGNAL_SQL`), and the script-agent test is built from the classifier's own `SCRIPT_AGENTS`
  (`scriptAgentSql`); `lib/lists/users.integration.test.ts` (PGlite, every committed migration)
  holds each twin to the TS. A new signal or agent rule changes both sides and that test.
- **The clients** come from `classifyUserAgent` (`lib/lists/user-agent.ts`, pure): okhttp is the
  Android app, CFNetwork/Darwin the iOS app, a `Mozilla/` agent a browser by name, an HTTP
  library, headless browser or crawler a script.
- **What the data can't say**: signing out deletes a session, so "No sign-in yet" also fits
  someone who signed out everywhere; last seen moves when Better Auth refreshes a session (about
  daily); verification links are signed JWTs, never stored, so only reset and delete links show.
- **The detail page checks `requireAdmin` before its read** (see Shell). Its header and section
  titles are static (`components/admin/users/sections.ts`), shared with its skeleton.
- **Below `lg` the list is cards** (`UserCard`, listkit's own switch); the table pins the user on
  the left and the controls on the right while the middle scrolls. The CSV's columns are
  `USER_EXPORT_FIELDS` (`lib/lists/user-export.ts`), not the table's.

## Social

`/admin/social` is where posts leave from. Nothing posts by itself: a post goes out by copy, a
platform's share link or its own studio, and a person checks it first.

- **The composer** (`components/admin/social/Composer.tsx`) turns any guide (the landing's
  `LEAD_GUIDE` first), calculator or exercise (`readSocialPieces`, `lib/social/pieces.ts`, words
  from the page's own Open Graph card) into a post for one channel in English or Spanish
  (`composePost`, `lib/social/compose.ts`): title, summary cut at a word to fit, where to read on
  and the topic's hashtags. Edits live per page, channel and language until the page reloads.
- **Every channel's facts are one table**, `DESTINATIONS` (`lib/social/destinations.ts`): its
  limit, title field, hashtag count, whether a caption link opens (Instagram, TikTok and Shorts
  say "link in bio" and offer the tagged link for it), its share intent or studio, and the date
  and source each was checked against. A platform changes these: re-check them there, and
  `destinations.test.ts` with them. X counts every link as 23 (`postLength`).
- **Every link is tagged** `utm_source=<channel>&utm_medium=social&utm_campaign=<page id>`
  (`taggedUrl`), so Traffic tells the channels and the pages apart.
- **Feed images**: `/og/social?kind=&id=&locale=&format=portrait|story[&download=1]` draws the
  page's card at 1080×1350 and 1080×1920 (`lib/og/social.tsx`, cached like the page cards),
  `noindex` and never in the sitemap.
- **AI drafts** (`draftSocialPost`, `app/admin/social/actions.ts`): off without
  `ANTHROPIC_API_KEY`, and the button says so. One click sends one guide's prose and its
  citations to Claude (`DRAFT_MODEL`) with a prompt (`buildDraftPrompt`, `lib/social/draft.ts`)
  that allows nothing outside them; a caption, a short-video script or a carousel comes back into
  the text box as a draft. Nothing is stored. Change the prompt's grounding rules only with its
  test.
- **The launch checklist** lights its phase from `appDistribution.status`, and the channel cards
  (`SOCIAL_CHANNELS`, `lib/social/plan.ts`) keep the set-up order; a claimed handle goes in its
  `profile`.
