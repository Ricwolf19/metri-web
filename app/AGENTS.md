# Routes, metadata and Open Graph (`app`)

How a page is routed, described to crawlers and shared. Repo-wide rules: [root](../AGENTS.md);
`/admin` has [its own guide](admin/AGENTS.md). `e2e/smoke.spec.ts` and `lib/og/cards.test.ts` hold
most of this.

## Routes

- **EN at the root, ES under `/es`** with translated paths, all in `ROUTES`
  (`lib/i18n/routes.ts`). The app opens and generates from some of them: rename one only with a
  redirect ([two repos](../docs/two-repos.md)).
- **`proxy.ts` redirects only a `GET` document navigation, and never a crawler** (its comments and
  `proxy.test.ts` say why). The one exception is a page on the
  [old domain](../docs/old-domain.md), which moves crawlers too.

## Metadata

- **An indexable page's `generateMetadata` never reads `searchParams`**: dynamic metadata streams
  after the HTML, so crawlers that run JS lose the title and canonical. A result that needs them
  gets a page of its own (`/quiz/result`, `/s/*`).
- **A Suspense around `useSearchParams` has the real content as its fallback**, or the HTML ships
  without it.
- **Every indexable page sets its own `alternates` and social tags** through `lib/seo/pages.ts`:
  the root's canonical is `/`, so a page without them says it duplicates the home page.
- **A title never ends in " · Metri"**: the root template appends it; one that names Metri goes
  through `pageTitle`.
- **`app/sitemap.ts` stays statically cached** (`"use cache"` + `cacheLife("max")`): a per-request
  sitemap broke Search Console ingestion.
- **JSON-LD is one `<script>` per node, never an array**: a bare array crashes page-scanning
  browser extensions (`components/seo/JsonLd.tsx`).

## A new public page

Done when all of these exist in both languages: its paths in `ROUTES`, its metadata through
`lib/seo/pages.ts`, its `opengraph-image.tsx` (`renderOgCard` with a card from `lib/og/cards.ts`),
its sitemap entry, and a line in `e2e/smoke.spec.ts` if it isn't covered by a listed family.
