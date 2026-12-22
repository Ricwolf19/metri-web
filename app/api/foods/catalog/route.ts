import { connection, NextResponse } from "next/server";

import { isFoodSort } from "@/lib/foods/browse";
import {
  browseCatalog,
  queryKey,
  searchCatalog,
} from "@/lib/foods/catalog-search";
import { isFoodCategory } from "@/lib/foods/library";
import { isLocale } from "@/lib/i18n/config";

/**
 * GET /api/foods/catalog?q=<words>&locale=<en|es> — public: the bundled USDA
 * catalogue searched with the app's ranking. 200 `CatalogSearch` (empty for a
 * blank query). With any of `category=<id>`, `sort=<FoodSort>`, `staples=1`
 * or `page=<n>` it is the library's browse instead: 200 `CatalogBrowse`, one
 * page of the filtered foods and every category's count. Each answer is
 * cached on the server (`use cache`, keyed by the folded query and the
 * filters) and at the CDN for a day: the catalogue only changes with a
 * deploy. `/api/foods/search` is the online (USDA FoodData Central) search, apart.
 */
export const GET = async (request: Request) => {
  await connection();
  const params = new URL(request.url).searchParams;
  const raw = params.get("locale");
  const locale = isLocale(raw) ? raw : "en";
  const key = queryKey(params.get("q") ?? "");
  const category = params.get("category");
  const sort = params.get("sort");
  const page = Number(params.get("page") ?? "1");
  const browsing =
    params.has("category") ||
    params.has("sort") ||
    params.has("staples") ||
    params.has("page");
  const body = browsing
    ? await browseCatalog({
        key,
        locale,
        category: isFoodCategory(category) ? category : null,
        sort: isFoodSort(sort) ? sort : "default",
        staples: params.get("staples") === "1",
        page: Number.isInteger(page) && page > 0 ? Math.min(page, 1000) : 1,
      })
    : key
      ? await searchCatalog(key, locale)
      : { q: "", foods: [], total: 0 };
  return NextResponse.json(body, {
    headers: {
      "Cache-Control":
        "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
};
