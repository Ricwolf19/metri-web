import { NextResponse } from "next/server";

import {
  PRIVATE,
  badRequest,
  foodSearchOff,
  refuseFoodAccess,
  upstreamFailed,
} from "@/lib/foods/access";
import { getFood } from "@/lib/foods/fatsecret";
import { foodId } from "@/lib/foods/query";

/**
 * GET /api/foods/<FatSecret food id> — one food per 100 g with its weighed
 * servings, what the app saves when a lifter picks an online result
 * (`lib/foods/AGENTS.md`). Account holders only.
 *
 * 200 `{ food: FoodDetail }` · 400 `bad_request` · 401 `unauthorized` · 404
 * `not_found` (no such food, or no serving with a weight) · 429 `rate_limited`
 * with `Retry-After` · 502 `upstream` · 503 `food_search_off`.
 */
export const GET = async (
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  const refused = await refuseFoodAccess();
  if (refused) return refused;
  const id = foodId((await params).id);
  if (!id) return badRequest();
  try {
    const found = await getFood(id);
    if (found.status === "off") return foodSearchOff();
    if (!found.value) {
      return NextResponse.json(
        { error: "not_found" },
        { status: 404, headers: PRIVATE },
      );
    }
    return NextResponse.json({ food: found.value }, { headers: PRIVATE });
  } catch (error) {
    return upstreamFailed(error);
  }
};
