import { connection, NextResponse } from "next/server";

import {
  PUBLIC,
  badRequest,
  foodSearchOff,
  refuseFoodAccess,
  upstreamFailed,
} from "@/lib/foods/access";
import { fdcKey, searchFoods } from "@/lib/foods/fdc";
import { searchPage, searchQuery } from "@/lib/foods/query";

/**
 * GET /api/foods/search?q=<words>&page=<0..9> — USDA FoodData Central's
 * search, public (no session): the site's online section and the app's, for
 * its account holders (`lib/foods/AGENTS.md`).
 *
 * 200 `{ foods: FoodSummary[], page, hasMore }`, a day at the CDN · 400
 * `bad_request` (fewer than two characters, or a page out of range) · 429
 * `rate_limited` with `Retry-After` · 502 `upstream` · 503 `food_search_off`
 * (no `FDC_API_KEY`). Errors are `no-store`.
 */
export const GET = async (req: Request) => {
  await connection();
  const params = new URL(req.url).searchParams;
  const q = searchQuery(params.get("q"));
  const page = searchPage(params.get("page"));
  if (!q || page == null) return badRequest();
  if (!fdcKey()) return foodSearchOff();
  const refused = await refuseFoodAccess(req);
  if (refused) return refused;
  try {
    const found = await searchFoods(q, page);
    if (found.status === "off") return foodSearchOff();
    return NextResponse.json(found.value, { headers: PUBLIC });
  } catch (error) {
    return upstreamFailed(error);
  }
};
