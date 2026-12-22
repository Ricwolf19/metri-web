import { connection, NextResponse } from "next/server";

import {
  PUBLIC,
  badRequest,
  foodSearchOff,
  notFound,
  refuseFoodAccess,
  upstreamFailed,
} from "@/lib/foods/access";
import { fdcKey, getFood } from "@/lib/foods/fdc";
import { foodId } from "@/lib/foods/query";

/**
 * GET /api/foods/<fdcId> — one USDA FoodData Central food per 100 g with its
 * weighed portions: what the app saves when a lifter picks an online result,
 * and the site's dialog (`lib/foods/AGENTS.md`). Public, no session.
 *
 * 200 `{ food: FoodDetail }`, a day at the CDN · 400 `bad_request` · 404
 * `not_found` (no such food, or no energy and macros to save) · 429
 * `rate_limited` with `Retry-After` · 502 `upstream` · 503 `food_search_off`.
 * Errors are `no-store`.
 */
export const GET = async (
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  await connection();
  const id = foodId((await params).id);
  if (!id) return badRequest();
  if (!fdcKey()) return foodSearchOff();
  const refused = await refuseFoodAccess(req);
  if (refused) return refused;
  try {
    const found = await getFood(id);
    if (found.status === "off") return foodSearchOff();
    if (!found.value) return notFound();
    return NextResponse.json({ food: found.value }, { headers: PUBLIC });
  } catch (error) {
    return upstreamFailed(error);
  }
};
