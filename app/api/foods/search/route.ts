import { NextResponse } from "next/server";

import {
  PRIVATE,
  badRequest,
  foodSearchOff,
  refuseFoodAccess,
  upstreamFailed,
} from "@/lib/foods/access";
import { searchFoods } from "@/lib/foods/fatsecret";
import { searchQuery, searchPage } from "@/lib/foods/query";

/**
 * GET /api/foods/search?q=<words>&page=<0..9> — the app's online food search
 * through FatSecret, for account holders (`lib/foods/AGENTS.md`).
 *
 * 200 `{ foods: FoodSummary[], page, hasMore }` · 400 `bad_request` (no words,
 * or a page out of range) · 401 `unauthorized` · 429 `rate_limited` with
 * `Retry-After` · 502 `upstream` · 503 `food_search_off` (keys not set).
 */
export const GET = async (req: Request) => {
  const refused = await refuseFoodAccess();
  if (refused) return refused;
  const params = new URL(req.url).searchParams;
  const q = searchQuery(params.get("q"));
  const page = searchPage(params.get("page"));
  if (!q || page == null) return badRequest();
  try {
    const found = await searchFoods(q, page);
    if (found.status === "off") return foodSearchOff();
    return NextResponse.json(found.value, { headers: PRIVATE });
  } catch (error) {
    return upstreamFailed(error);
  }
};
