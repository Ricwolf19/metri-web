# Online food search (`lib/foods`, `app/api/foods/*`)

Read with the root [`AGENTS.md`](../../AGENTS.md). The app's half (the opt-in, the search, saving
a pick as the lifter's own food) is in the app repo's `src/features/nutrition/AGENTS.md`, "Online
food search", and `src/features/AGENTS.md`, "Online features".

The app is offline-first, and its online food search is an OPT-IN convenience (owner's call,
2026-12-10): the lifter turns it on after reading what it reaches and what it sends. It reaches
Open Food Facts straight from the phone, and FatSecret through these routes, for account holders
only. The FatSecret key never leaves this server.

## The endpoints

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

## Configuring it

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
