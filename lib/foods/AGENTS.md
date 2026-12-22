# Foods (`lib/foods`, `components/foods`) — agent guide

The public food library (`/foods`, `/es/alimentos`) and its online section, which reads the
app's FatSecret proxy (`app/api/foods/*`). Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md);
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
- **The data never reaches a client bundle.** Only `catalog.ts` (`server-only`) imports
  `lib/foods/data` (held by `catalog.test.ts`); pages hand the client only what they draw
  (`panelFood` in `view.ts`: one food's numbers, serving and portions, the portions already in the
  page's language). The copies are out of Prettier and ESLint (their style is the app's).
- **Credit**, on every food page, category page, the index and the shared page:
  `foods.credit` ("Food data: USDA FoodData Central (FNDDS 2021–2023 and SR Legacy)." / "…Nombres
  en español: traducción de metri."), the app's own words. A food page also links its USDA record
  (`fdcUrl`).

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

- **Signed in, under the catalogue's hits**: "More foods online" from `/api/foods/search` (3
  letters or more, 500 ms after the typing stops, the last question aborted), each hit opening a
  dialog over `/api/foods/<id>` with the same panel and Copy, never Share (FatSecret's data isn't
  stored). `online-types.ts` is the proxy's answers as this client reads them (the proxy's own
  shapes are `normalize.ts` and `access.ts`): change it when they change. Every error reads
  "isn't available right now"; `food_search_off` (no FatSecret keys) hides the section, and a
  food's `not_found` says it has no weight to scale. Signed out, one line says what signing in
  adds. `readOnline` (`online.ts`) never rejects.
- **FatSecret's credit** ("Powered by fatsecret Platform API", never translated, linking
  https://platform.fatsecret.com) shows wherever its data does, and once on the index always.

## The online food search proxy (`app/api/foods/*`)

Read with the root [`AGENTS.md`](../../AGENTS.md). The app's half (the opt-in, the search, saving
a pick as the lifter's own food) is in the app repo's `src/features/nutrition/AGENTS.md`, "Online
food search", and `src/features/AGENTS.md`, "Online features".

The app is offline-first, and its online food search is an OPT-IN convenience (owner's call,
2026-12-10): the lifter turns it on after reading what it reaches and what it sends. It reaches
Open Food Facts straight from the phone, and FatSecret through these routes, for account holders
only. The FatSecret key never leaves this server.

### The endpoints

| Method and path                        | Answers                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `GET /api/foods/search?q=<words>&page` | 200 `{ foods: FoodSummary[], page, hasMore }`; 400 `bad_request` (under 2 chars) |
| `GET /api/foods/<food id>`             | 200 `{ food: FoodDetail }`; 404 `not_found` (no such food, or no serving weighed) |

Both: 401 `unauthorized` without a session, 429 `rate_limited` with `Retry-After` past
`FOOD_SEARCH_LIMIT` (200 an hour per account, searches and reads together, counted in the
`rate_limit` table like the photo uploads), 502 `upstream` when FatSecret fails, 503
`food_search_off` until both keys are set. Every answer is `private, no-store`. The shapes are
`lib/foods/normalize.ts`: a search hit is its serving's numbers as FatSecret's summary line states
them (`serving.grams` only when that line is a weight); a food is per 100 g (a millilitre counts
as a gram, as the app counts it), the sugars, saturated fat and sodium null when unknown — never
0 — and every serving FatSecret weighs. `restaurant` is a brand that starts with one of
`RESTAURANT_CHAINS` (FatSecret's search has no restaurant type).

- **The session is the app's**: the same cookie its profile and sync calls send
  (`authClient.getCookie()`). The account id counts the allowance and nothing else: never logged,
  and never beside a query. A failure is logged as `foods.fatsecret-failed` with FatSecret's status
  and code only.
- **FatSecret's terms** (platform.fatsecret.com/terms, /attribution): content may be kept 24 hours
  (ids for good), so the caches here are minutes (`fatsecret.ts`); FatSecret staff allow keeping
  it on the user's device, which is what the app does with a pick. Wherever its content shows, the
  app credits "Powered by fatsecret Platform API" linking to platform.fatsecret.com, the privacy
  page here carries the same snippet, and the store listing must say "Powered by fatsecret
  nutrition API". The free tier is US data in English, 5,000 calls a day.

### Configuring it

- **Keys**: `FATSECRET_CLIENT_ID` and `FATSECRET_CLIENT_SECRET` (platform.fatsecret.com → My
  Account → API keys, OAuth 2.0). Both or neither (`lib/env.ts`); without them the routes answer
  503 and the app says the search is unavailable.
- **The IP allow-list**: FatSecret hands an OAuth token only to the addresses listed on the key
  (code 21 in the logs: the address is missing). Vercel Functions leave from changing addresses
  and Vercel publishes no range, so production needs fixed ones: Vercel's **Static IPs** (Pro or
  Enterprise, $100 a month per project in Vercel's mid-2026 pricing; project Settings →
  Networking → Advanced Networking → Static IPs → Configure Regions), then list the two addresses
  of the functions' region on the key and redeploy. The other way is a fixed-IP egress proxy
  service, which needs code here (the FatSecret calls sent through it): not built. Premier keys
  may list ranges in CIDR. `next dev` calls from your own address: list it too while testing.
- **Scope**: the token asks for `basic` (`foods.search` v1 and `food.get` v4). With Premier, newer
  versions add servings to the search and Mexico's data (`region=MX`): change both here and in the
  tests.
