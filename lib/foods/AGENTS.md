# Foods (`lib/foods`, `components/foods`) — agent guide

The public food library (`/foods`, `/es/alimentos`) and its online section, which reads the
USDA FoodData Central proxy (`app/api/foods/search`, `app/api/foods/[id]`) the app uses too. Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md);
the pages' routes, metadata and cards follow [`app/AGENTS.md`](../../app/AGENTS.md).

## Library

### A copy of the app's catalogue

- **The app is the source**, as for the exercise catalog. `lib/foods/data/` holds the app's
  `foods.data.ts` (146 curated SR Legacy staples), `fndds.data.ts` (5,183 FNDDS 2021–2023 foods)
  and `portions.ts` (USDA's portion words in Spanish, by rule), copied by `scripts/sync-foods.ts`
  with only their type-only imports pointed at `lib/foods/types.ts`. Never edit a copy: change the
  app, then run `bun scripts/sync-foods.ts` (`METRI_MOBILE=<path>` when the checkout isn't at
  `../metri-mobile`, as in an agent worktree), and move `FOODS_UPDATED_ON` (`library.ts`), the
  pages' `<lastmod>`.
- **`catalog.test.ts` holds the copy**: every id once (`rice-white-raw`, `fndds-<code>`), both
  names, a known shelf, every portion writable in Spanish, `FOOD_COUNT` true to the data. When the
  app's checkout is found it compares each copy byte for byte and fails on drift; CI has none and
  skips that part.
- **Ids are a stored format** (the app's `food_logs.foodId`, and these pages' URLs): never rename
  one.
- **The data never reaches a client bundle.** Only `catalog.ts` and `packaged.ts` (both
  `server-only`) import `lib/foods/data` (held by `catalog.test.ts`); pages hand the client only what they draw
  (`panelFood` in `view.ts`: one food's numbers, serving and portions, the portions already in the
  page's language). The copies are out of Prettier and ESLint (their style is the app's).
- **Credit**, on every food page, category page, the index and the shared page:
  `foods.credit` ("Food data: USDA FoodData Central (FNDDS 2021–2023 and SR Legacy)." / "…Nombres
  en español: traducción de metri."), the app's own words. A food page also links its USDA record
  (`fdcUrl`).

### Packaged foods (Open Food Facts)

- **The app's barcode extract, copied**: `lib/foods/data/packaged.data.ts` (15,492 products sold
  in Mexico, ~1.3 MB, one row each: `code|name|brand|quantity|serving|unit|kcal|protein|carbs|
  fat|fiber|sugars|satFat|sodium mg`, sorted by code) and the app's `ATTRIBUTION.md` as
  `lib/foods/data/ATTRIBUTION.md`, the data's licence notice, under a "copied" note (its relative
  links are the app repo's). `scripts/sync-foods.ts` copies both with the catalogue, and
  `catalog.test.ts` holds them byte for byte to the app's checkout. Never edit them: the app
  builds the extract (`scripts/build-off-mx.ts`).
- **`packaged.ts` (`server-only`) is the app's decoder and barcodes, ported** (app `packaged.ts`
  `decodeRow`/`findRow`, `barcode.ts` `canonicalCode`/`expandUpcE`/`lookupCodes`): a binary
  search by canonical code (EAN-13, a UPC-A with its leading 0, a UPC-E as its UPC-A, an EAN-8
  as itself). An empty field is unknown, never 0. `unit` `ml` means per 100 ml, and metri counts
  1 ml as 1 g (`foods.packaged.perMl` on the page, the app's words). About 536 rows lack a macro:
  they are PARTIAL, shown, their unknowns read "—" (list, label, headline, card) and "unknown"
  in Copy; the JSON leaves an unknown out, and the energy split is hidden. The app logs a product
  as `off:<code>`; the share links here use the same id.
- **Search** (`catalog-search.ts`): `GET /api/foods/catalog` also searches the products by name,
  then by name and brand together, through `search.ts` (the same folding, plurals and tiers);
  a query of 8–14 digits is a barcode, looked up directly (canonicalised). They come back as a
  group apart (`packaged`, `packagedTotal`; top `PACKAGED_LIMIT` = 12 under the catalogue's
  list, with brand and per-100 numbers), headed "Packaged foods (Mexico) · Open Food Facts".
  The index's filters gain **Source** (`?source=usda|packaged`, `browse.ts`): all, the USDA
  catalogue, or the products alone, paged 60 at a time and sorted (an unknown sorts last). A
  category page and "staples only" list no product (they sit on no shelf), so the category
  links drop the source and a category page has no Source group.
- **`/foods/p/<code>`** (`/es/alimentos/p/<code>`, `PACKAGED_SEGMENT`, the same in both
  languages, so the language switch maps it): `PackagedArticle`, the same `FoodPanel` (the
  package's serving when it states one, else 100 g; `servingG` null counts only in grams), the
  label, Copy and Share (`/s/food/off:<code>`, `/og/food?id=off:<code>`), the brand and the
  package's size under the name. Rendered on demand and kept (one sample in
  `packagedStaticParams`, so the build doesn't grow by 15,000 pages); an unknown or non-canonical
  code is a 404. Its metadata never reads the query.
- **`PACKAGED_INDEXABLE`** (`library.ts`, off): while off the pages are `noindex, follow`
  (`PACKAGED_ROBOTS`) and out of the sitemap (`app/sitemap.test.ts`); flipping it indexes them
  and lists them. Thin content was the reason to wait (owner's call, 2026-12-21).
- **Licence: ODbL.** The web's copy is a derivative database of Open Food Facts', so it is
  available under the Open Database License 1.0 (its contents under the DbCL 1.0), as the app's
  is: `lib/foods/data/packaged.data.ts` and its notice, public in this repository, are that
  database. The repo's MIT licence covers its code, not this data. **Credit** wherever a product
  shows (`OffCredit`): "Product data: Open Food Facts contributors (ODbL)" / "Datos de productos:
  colaboradores de Open Food Facts (ODbL)", linking the product's own page
  (`https://world.openfoodfacts.org/product/<code>`) or the site under a list, plus the licence
  sentence on the product page and the index. No product image: those are CC BY-SA.

### The app's math and rules

- **`amounts.ts` is the app's, line for line** (`scale`, `scaleExtras`, `kilojoules`,
  `unitChoices`, `servingsFor`, `foodTitle`): kcal whole, macros, sugars and saturated fat to
  0.1 g, sodium to the mg, kJ = round(kcal × 4.184), the split protein × 4, carbs × 4, fat × 9.
  Change it in the app first.
- **Unknown is null, never 0**: the label leaves out an extra the source doesn't list, a fiber
  nobody stated reads "—", and the copy formats write "unknown".
- **Units are known by their weight**: the serving (unless a portion weighs as much), each
  portion, grams. Their words are the app's (`amount-text.ts`): "1 cup (158 g)", "2 × 1 cup
  (316 g)", "2 servings (300 g)", "150 g".
- **Values are for the raw weight unless the name says cooked** (`foods.rawNote`, on every food).
- **`search.ts` is the app's `searchFoods`**, catalogue only: exact name, whole-word start, start
  inside a longer word, a later word, then the other language's name by whole-word starts; plurals
  and accents folded. It was compared result for result against the app's over the whole
  catalogue in both languages; keep it that way.

### Pages and their URLs

- **One library frame, shared with the exercises** (`components/library`: `LibraryShell`,
  `FilterGroup`/`FilterOption`, `FilterChips`, `LibrarySearch`, `SortSelect`, `Pagination`). From
  `lg` the filters sit in a left column that a toggle folds away for the session
  (`sessionStorage`, read after hydration, so the HTML always carries it open); below `lg` they
  open in a left `Sheet` from "Filters (n)". Over the results: the search, the sort, then the count
  and the active filters as removable chips with "Clear all".
- **`FoodBrowser` is that frame for foods**, on the index and every category page. Its filters:
  the eight categories in the app's order with their counts (links to their pages, the browse's
  query carried along; "All foods" is the index) and "Staples only". Its sorts (`browse.ts`):
  the shelf's order (staples first, A to Z; the search's ranking while there is a query), name,
  fewest or most kcal, most protein, the sorted column lit in the list. The browse lives in the
  URL (`?q=`, `?sort=`, `?staples=1`, through the History API); the category is the path.
- **The default state is the page's own HTML**: no query, the shelf's order and every food show
  the server-rendered `children` (the index's staples by category; a category page's foods and its
  pager of real links). Anything else asks `GET /api/foods/catalog` for one page of the browse
  (`category`, `sort`, `staples`, `page` beside `q`: `browseCatalog`, 60 a page with every
  category's count for the query, `use cache` per request plus a day at the CDN) and pages it with
  buttons, since no crawler sees it. Without those params the route is still the plain search
  (`searchCatalog`, top 40). Both Suspense fallbacks are the frame around the real list.
- **`/foods`**: the frame around the eight categories with their staples, each linking its page.
  The online section (`OnlineFoods`) sits under a search's results, on the index only.
- **`/foods/category/<category>`** (`/es/alimentos/categoria/…`): every food of the shelf,
  staples first then A to Z, `CATEGORY_PAGE_SIZE` (60) a page (`/2`, `/3`…, every page at build),
  with a numbered pager of links (prev and next, the ends, the pages around the current one; a
  phone sees "2 / 47" between the arrows, the numbers still in the HTML), so every food page is
  linked from HTML. The category ids are the app's (`protein`, `dairy`…), the same in both
  languages.
- **`/foods/<id>`**: the staples are prerendered in both languages (`foodStaticParams`); an FNDDS
  food renders on its first visit and Cache Components keeps it, so the build draws 292 food
  pages, not 10,000 (their Open Graph cards the same way). Its metadata never reads the query.
- **The amount is in the URL** (`amount-url.ts`): nothing for the food's default (one serving, or
  the portion that weighs it; 100 g when the serving is a gram), `?g=150` for grams,
  `?n=2&u=158` for two of the unit weighing 158 g (`u` is a unit's weight, as the app stores
  `unit_g`), `?n=2` for two of the default unit. A `u` the food doesn't list reads as grams of
  that weight. The panel (`FoodPanel`) mirrors it through the History API; its Suspense fallback
  is the panel at the default amount, so the HTML carries the whole label.
- **Share** (`FoodShareDialog` on `ShareResultDialog`): `/s/food/<id>?locale=&…` (noindex, the
  one food page whose metadata reads the query) and the card `/og/food?id=&locale=&…`.
- **Copy** (`CopyNutritionButton`, formats in `copy.ts`): the button is "Copy for AI", Markdown
  (a table Nutrient | Per {amount} | Per 100 g, the source and its FDC ID, the page); its menu
  holds only the other formats, so no choice appears twice, and every label keeps one pattern
  ("Copy for AI", "Copy as text", "Copy as JSON"): plain text, or the app's foods file JSON
  (`{"metri":"foods","version":1,"foods":[…]}`, the
  amount on screen as its `serving_g`; an unknown fiber is left out, since the app's import reads
  a missing one as 0). The text is built in the click and handed to the clipboard at once (iOS
  Safari needs the gesture), with an `execCommand` fallback.
- **The app note** says only what `app.feature.food` claims.

### The online section

- **For everyone, under the catalogue's hits**: "More foods from USDA" from `/api/foods/search`
  (3 letters or more, 500 ms after the typing stops, the last question aborted), each hit opening
  a dialog over `/api/foods/<fdcId>` with the same panel and Copy (its source "USDA FoodData
  Central (Branded)" and its FDC ID), never Share (an online food has no page here). A Branded
  hit shows its brand. `online-types.ts` is the proxy's answers as this client reads them (the
  proxy's own shapes are `normalize.ts` and `access.ts`): change it when they change. Every error
  reads "isn't available right now"; `food_search_off` (no `FDC_API_KEY`) hides the section, and
  a food's `not_found` says USDA lists no energy and macros for it. `readOnline` (`online.ts`)
  never rejects, and sends no cookies: the answers are public.
- **The credit** "Food data: USDA FoodData Central" (`foods.online.credit`, linking
  https://fdc.nal.usda.gov, `UsdaCredit`) shows wherever its results do. The data is CC0, so it
  is a courtesy USDA asks for, not a licence term.

## The online food search proxy (`app/api/foods/search`, `app/api/foods/[id]`)

Read with the root [`AGENTS.md`](../../AGENTS.md). The app's half (the opt-in, the search, saving
a pick as the lifter's own food) is in the app repo's `src/features/nutrition/AGENTS.md`, "Online
food search", and `src/features/AGENTS.md`, "Online features".

USDA FoodData Central (FDC) is the US Department of Agriculture's public food database:
Foundation, SR Legacy, Survey (FNDDS) and Branded foods (hundreds of thousands of US products),
public domain (CC0). The routes are public, for anyone with or without an account (owner's call,
2026-12-21): this site's online section and the app's online search, which stays an opt-in and
also asks Open Food Facts straight from the phone. Both privacy policies say so in the same words
(`lib/legal/content.ts`, "Online features in the app"). The FDC key never leaves this server.

It replaced FatSecret on 2026-12-21: FatSecret's OAuth tokens are allow-listed by IP on every
tier, free included, so Vercel would have needed paid static IPs.

### The endpoints

| Method and path                           | Answers                                                                      |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| `GET /api/foods/search?q=<words>&page=0…9` | 200 `{ foods: FoodSummary[], page, hasMore }` (20 a page)                    |
| `GET /api/foods/<fdcId>`                  | 200 `{ food: FoodDetail }`; 404 `not_found` (no such food, or no energy and macros) |

Both: 400 `bad_request` (under 2 characters, a page past 9, an id that isn't an fdcId), 429
`rate_limited` with `Retry-After`, 502 `upstream` when FDC fails (its own 429 included: the key's
hour is spent), 503 `food_search_off` without a key. A success is `public, s-maxage=86400,
stale-while-revalidate=604800`; every error `no-store`.

- **The shapes are `normalize.ts`** and a stored contract (the app reads them): add fields, never
  rename one. A hit and a food carry `source: "usda"` and `dataType` (`"Branded"`,
  `"Foundation"`, `"SR Legacy"`, `"Survey (FNDDS)"`); `restaurant` stays, always false. A hit is
  its serving's numbers: a Branded label's serving (`householdServingFullText` at `servingSize`
  g or ml), else 100 g; kcal whole, macros to 0.1 g, null when FDC doesn't state one. A food is
  per 100 g as FDC states it (a Branded food's too; a gap is filled from its `labelNutrients`),
  kcal, grams and sodium to 0.1, the fiber, sugars, saturated fat and sodium null when unknown,
  never 0; its servings are the label's serving or FDC's `foodPortions` with a `gramWeight` (not
  RACC), `servingG` the first, else 100. No energy or no macro is 404: nothing is guessed.
- **Nutrients by id**: energy 1008, else Atwater 2048 then 2047, else kJ 1062 / 4.184; protein
  1003; fat 1004, else 1085; carbs 1005, else 1050; fiber 1079; sugars 2000, else 1063;
  saturated fat 1258; sodium 1093. FDC writes names and brands of Branded foods in capitals;
  they read in sentence and title case.
- **The app's fixtures** are `fixtures/app-*.json`: the routes' bodies for the real FDC answers
  in `fixtures/fdc-*.json` (`normalize.test.ts` holds them equal), and `app-fixtures.test.ts`
  runs the app's reader on them. Copy them to the app when the shapes change.
- **Logs** carry outcome codes and FDC's status only (`foods.usda-failed`, `foods.usda`): never
  the words, the id or the address.

### Caching

Three layers, each keyed by what the answer depends on, so FDC's 1,000 requests an hour go a
long way:

1. **The CDN** (`s-maxage` a day, stale a week): a repeated URL never reaches the function.
2. **`"use cache: remote"`** in `fdc.ts` (`cacheLife`: revalidate a day, expire 30 days;
   `cacheTag` `foods:usda`, `foods:usda:search`, `foods:usda:food:<id>`), keyed by the
   lower-cased words and page, or the id. Remote rather than plain `use cache`: these routes run
   on request, where the in-memory cache is one instance's and short-lived, and the upstream is
   rate-limited, which is the case Next's guide gives for a shared remote cache (as Search
   Console's reads here). The cost is a remote lookup on each call that reaches the function, and
   Vercel's runtime cache storage. FDC's data changes with its releases, a few a year, and is CC0,
   so long lives are fine. A failure throws inside the scope and is never cached; an id FDC
   answers 404 is cached as null.
3. Nothing else: the old in-memory TTL cache went with FatSecret.

### The per-address allowance

`FOOD_SEARCH_LIMIT` (`access.ts`): 100 requests an hour per address, searches and foods
together, counted in the shared `rate_limit` table (`createRateLimitStore`, like the photo
uploads) under a SHA-256 of the address, never the address itself. It counts what reaches the
function (the CDN's hits are free); the server cache can't tell the route a hit from a miss before
the call, so a server-cache hit counts too. The address is `x-vercel-forwarded-for`, else
`x-real-ip`, else the first `x-forwarded-for` (Vercel sets them). A bad request and a search
that is off are refused before counting. The app's requests come from each phone's address, so a
lifter's searching counts apart from everyone else's.

### Configuring it

- **`FDC_API_KEY`**: a free data.gov key (https://fdc.nal.usda.gov/api-key-signup), 1,000
  requests an hour per key, sent in the `X-Api-Key` header, never in a URL. Without it the routes
  answer 503, the site hides its section and the app says the search is unavailable. In `next
  dev` without one, `DEMO_KEY` is used (30 an hour per address); never in production.
- **Privacy**: the policy's "Online features in the app" (`lib/legal/content.ts`) says what each
  search sends, the app's and the site's; the app copies it word for word. Change both together.
