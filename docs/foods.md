# Foods (`lib/foods`, `components/foods`, `app/api/foods`)

The public food library, and the food search this site and the app share. The app leads the catalog
([who leads](two-repos.md#who-leads)).

## What the app relies on

- **Its rules, ported line for line**: `amounts.ts`, `search.ts`, `packaged.ts`. Change them in the
  app first; the search answers result for result as the app's does.
- **The answers' shapes**: `normalize.ts` for `/api/foods/search` and `/api/foods/<fdcId>`,
  `CatalogSearch` (`catalog-search.ts`) for `/api/foods/catalog`. Add fields, never rename one. When
  `normalize.ts` changes, copy `fixtures/app-*.json` to the app.
- **The refusals' statuses** (`access.ts`): the app takes 400, 404, 429 (with its `Retry-After`),
  502 and 503 as quiet answers and reports any other as an error.
- **The ids**: a catalog hit's `id` and a product's `code` open the phone's own copy of that food,
  and the app's `food_logs` store them.

## Credit and privacy

- **Every surface that shows a food credits its source**: `foods.credit` for USDA (CC0, so a
  courtesy), `OffCredit` for Open Food Facts (ODbL, so required).
- **What a search sends is in the privacy policy** ("Online features in the app",
  `lib/legal/content.ts`), which the app copies word for word: change both together.
- **USDA replaced FatSecret** ([why](adr/0004-usda-for-online-food-search.md)).
