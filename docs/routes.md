# Routes, metadata and Open Graph (`app`)

`e2e/smoke.spec.ts` holds most of this on every public page; the rest is in the headers of
`proxy.ts`, `lib/i18n/routes.ts` and `lib/seo/pages.ts`.

- **An indexable page's `generateMetadata` never reads `searchParams`**: dynamic metadata streams
  after the HTML, so crawlers that run JS lose the title and canonical. A result that needs them
  gets a page of its own (`/quiz/result`, `/s/*`).
- **A Suspense around `useSearchParams` has the real content as its fallback**, or the HTML ships
  without it.

## A new public page

Done when all of these exist in both languages:

- its paths in `ROUTES`, and its metadata through `lib/seo/pages.ts` (without its own canonical it
  claims to duplicate the home page);
- its `opengraph-image.tsx`: `renderOgCard` with a card from `lib/og/cards.ts`;
- its entry in `app/sitemap.ts`;
- a line in `e2e/smoke.spec.ts`, unless a listed family covers it.
