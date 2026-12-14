# Routes, metadata and Open Graph (`app`) — agent guide

How a page is routed, described to crawlers and shared. Repo-wide rules live in the
[root `AGENTS.md`](../AGENTS.md); `/admin` has [its own guide](admin/AGENTS.md).

## Routes

- **EN at the root, ES under `/es`** with translated paths (`/es/herramientas/…`, `/es/test`,
  `/es/ruta`), all in `ROUTES` (`lib/i18n/routes.ts`). The app's docs generator reads `ROUTES`
  and `CALC_IDS`, and the app opens some of these paths (root, Two repos): rename none without a
  redirect.
- **`proxy.ts` (locale detection) only redirects a `GET` document navigation.** Server Action
  POSTs, RSC fetches and prefetches pass through untouched, or the client receives HTML where it
  expects a Flight payload ("An unexpected response was received from the server"). Its matcher
  skips them outright (`missing` `rsc` and `next-action`, held by `proxy.test.ts`): on Vercel
  the proxy is Node.js compute run before the CDN cache, billed per run, and every prefetch
  segment would start it.
- **`proxy.ts` never redirects a crawler or link-preview bot** (`isCrawler`, held by
  `proxy.test.ts`): Google's locale-aware crawling sends `Accept-Language`, and a 307 from an EN
  URL makes it read as a redirect to the ES page.
- **Except the old domain's pages**: a page on metri.info or www.metri.info moves for good (308)
  to the same path on `siteUrl`, for crawlers too, since that is how search engines learn the move
  (`movedPage`, `lib/legacy-domain.ts`). It switches on only once `NEXT_PUBLIC_APP_URL` names the
  new domain. The API, `/og` and `/download/apk` keep answering on the old domain (the matcher),
  for installed app builds, sent emails and old shares.

## Metadata

- **SEO is server-first**: Metadata API, JSON-LD, file-based sitemap, robots and manifest,
  dynamic OG. SEO and analytics playbooks live in the maintainer's private notes.
- **`app/sitemap.ts` must stay statically cached** (`"use cache"` + `cacheLife("max")`): a
  per-request sitemap broke Search Console ingestion.
- **Every `<lastmod>` is the day that page's content changed, never the build time** (a date
  that moves on every deploy teaches Google to ignore them): calculators `CALC_LAST_REVIEWED`,
  guides their `updatedAt` or `DOC_LAST_REVIEWED`, privacy and terms `LEGAL_UPDATED_ON`, an
  index the latest of what it lists; a page with no content date leaves it out. Held by
  `app/sitemap.test.ts`.
- **An indexable page's `generateMetadata` never reads `searchParams`.** Dynamic metadata is
  streamed after the HTML to crawlers that run JS, Googlebot included, so the title and canonical
  go missing. Shared quiz results live on `/quiz/result` for that reason (`lib/quiz/metadata.ts`).
- **A Suspense around `useSearchParams` renders the real content as its fallback**
  (`DocsIndex`), or the prerendered HTML ships without it.
- **Every indexable page sets its own `alternates`.** The root layout's canonical is `/`, so a
  page without them tells Google it duplicates the home page.
- **Every indexable page sets its own social tags** through `sectionMetadata`, `routeMetadata` (a
  page in `ROUTES`) or `socialMetadata` (`lib/seo/pages.ts`), or it shares the home page's
  `og:url`, title and X card.
- **Titles.** The root title template appends " · Metri": a page's own title never ends in it,
  and one that names Metri ("About Metri") goes through `pageTitle`, which skips the template.
- **`e2e/smoke.spec.ts` guards the page HTML**: no metadata that depends on `searchParams`, the
  real content in every Suspense fallback, each canonical the page's own path, and never
  "Metri · Metri".

## Open Graph

- **Every public page has its own Open Graph card in its language.** The segment's
  `opengraph-image.tsx` is one line: `renderOgCard(pageCard | calcCard | docCard)`.
- `lib/og/cards.ts` says what each card holds: a guide its sections and reading time, a
  calculator its formula, an index what it lists.
- `lib/og/render.tsx` draws it (Geist TTFs from `geist`, traced in `next.config.ts`) inside
  `"use cache"`, so every card is prerendered at build: guide and calculator cards through their
  own `generateStaticParams`. Without the cache, Cache Components renders each on request.
- `lib/og/render.tsx` also supplies the frame, brand and footer the share images
  (`/og/calc|quiz|body`) are built from.
- **A new page gets a card**; `lib/og/cards.test.ts` holds every calculator and guide to one in
  both languages.

## JSON-LD

- **One `<script type="application/ld+json">` per node, never one array.** A bare array makes
  `JSON.parse(el.textContent)["@context"]` undefined, which is how page-scanning browser
  extensions crash on our pages. `components/seo/JsonLd.tsx` explains the escaping too.
