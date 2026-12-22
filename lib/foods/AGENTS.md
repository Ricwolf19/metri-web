# Foods (`lib/foods`, `components/foods`, `app/api/foods`)

The public food library (`/foods`), and the USDA search proxy this site and the app share. Repo-wide
rules: [root](../../AGENTS.md); pages: [`app/AGENTS.md`](../../app/AGENTS.md).

## A copy of the app's catalogue

- **The app is the source.** `lib/foods/data` is written by `bun scripts/sync-foods.ts`
  (`METRI_MOBILE=<path>` when the checkout isn't at `../metri-mobile`), and `catalog.test.ts` fails
  on drift. Move `FOODS_UPDATED_ON` with a copy.
- **The app's rules are ported line for line**: `amounts.ts`, `search.ts`, `packaged.ts`. Change
  them in the app first; the search answers result for result as the app's does.
- **Ids are stored**: the app's `food_logs` and these URLs name them.
- **The data never reaches a client bundle**: only `catalog.ts` and `packaged.ts` import it, and
  pages hand the client one food at a time (`view.ts`).
- **Unknown is null, never 0**: it reads "—" on a label and "unknown" in Copy.

## Credit and licences

- **USDA data is CC0**; `foods.credit` is a courtesy, in the app's words, wherever a food shows.
- **Packaged foods are ODbL**: `packaged.data.ts` is a derivative database of Open Food Facts', so it
  and its [notice](data/ATTRIBUTION.md) stay public here, and `OffCredit` shows wherever a product
  does. The repo's MIT licence covers the code, not this data. Product images are CC BY-SA: show
  none.
- **Product pages are `noindex`** until `PACKAGED_INDEXABLE` flips: 15,000 thin labels (owner's
  call, 2026-12-21).

## Pages

- **The default state is the page's own HTML**, so crawlers reach every food by links; any filter,
  sort or query asks `/api/foods/catalog` instead.
- **Only the staples are prerendered**; other foods render on first visit and are kept, so the build
  doesn't draw ten thousand pages.
- **Copy builds its text inside the click**: iOS Safari needs the gesture.
- **The library frame** (`components/library`) is shared with the exercises.

## The USDA proxy

`GET /api/foods/search` and `/api/foods/<fdcId>`: public, no session (owner's call, 2026-12-21).

- **The app searches `/api/foods/catalog` too**, words and locale only, so `CatalogSearch`
  (`catalog-search.ts`) is a contract as well: a hit's `id` and a product's `code` open the phone's own
  copy of that food.
- **Its shapes (`normalize.ts`) are a contract**: the app reads them. Add fields, never rename one;
  when they change, copy `fixtures/app-*.json` to the app.
- **The app reads its error codes** (`access.ts`): 503 `food_search_off` hides the section, 502
  `upstream` and 429 `rate_limited` read as unavailable.
- **Logs carry outcome codes only**, never the words, the id or the address.
- **What a search sends is in the privacy policy** ("Online features in the app",
  `lib/legal/content.ts`), which the app copies word for word: change both together.
- **It replaced FatSecret**, whose tokens are allow-listed by IP on every tier: Vercel would have
  needed paid static IPs.

### Configuring it

`FDC_API_KEY` is a [free data.gov key](https://fdc.nal.usda.gov/api-key-signup). The layers that
protect its hourly allowance are the CDN, the remote cache in `fdc.ts` and the per-address limit in
`access.ts`.
