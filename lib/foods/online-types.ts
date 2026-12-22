/**
 * The online food search's wire format, as the library's client reads it:
 * what `GET /api/foods/search` and `GET /api/foods/<id>` answer (USDA
 * FoodData Central, normalised on this server; the proxy's own shapes are
 * `FoodSummary` and `FoodDetail` in `lib/foods/normalize.ts`, its refusals
 * `lib/foods/access.ts`). Read leniently: a field the proxy always sends may
 * still be typed nullable here, so a reader never trusts more than it needs.
 *
 * Unknown is `null`, never 0 (a missing number beats a wrong zero).
 */

/** The FDC data types the search returns. */
export type OnlineDataType =
  | "Branded"
  | "Foundation"
  | "SR Legacy"
  | "Survey (FNDDS)";

/** One search hit. Its numbers are for its serving: a Branded label's, else
 * 100 g; `serving.grams` is null when the serving names no weight. */
export type OnlineFoodHit = {
  /** FDC's `fdcId`. */
  id: string;
  source: "usda";
  dataType: OnlineDataType;
  name: string;
  /** A Branded food's brand; null otherwise. */
  brand: string | null;
  /** Always false (FDC has no restaurant foods), kept for the app. */
  restaurant: boolean;
  serving: { text: string | null; grams: number | null };
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
};

/** `GET /api/foods/search?q=<words>[&page=<n>]` → 200. `page` counts from 0. */
export type OnlineFoodSearch = {
  foods: OnlineFoodHit[];
  page: number;
  hasMore: boolean;
};

/** A portion FDC states with its weight. */
export type OnlineServing = { text: string; grams: number };

/** Per 100 g, as FDC states it. Energy and the three macros are always there
 * (a food without them answers 404); the rest are null when FDC doesn't list
 * them. */
export type OnlineFoodPer100 = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number | null;
  sugarsG: number | null;
  satFatG: number | null;
  sodiumMg: number | null;
};

export type OnlineFoodDetail = {
  id: string;
  source: "usda";
  dataType: OnlineDataType;
  name: string;
  brand: string | null;
  restaurant: boolean;
  per100: OnlineFoodPer100;
  /** The food's own serving: the label's, else its first portion, else 100. */
  servingG: number | null;
  /** Every portion with a weight, the serving first. */
  servings: OnlineServing[];
};

/** `GET /api/foods/<id>` → 200. */
export type OnlineFoodAnswer = { food: OnlineFoodDetail };

/**
 * Every non-2xx answer's body (`lib/foods/access.ts`). Any of them reads as
 * "unavailable right now" and is never reported; `food_search_off` (no
 * `FDC_API_KEY`) hides the section, and a food's `not_found` (no such food,
 * or no energy and macros) refuses that pick in words.
 *
 * - 400 `bad_request`: no words, or a page or id out of shape.
 * - 404 `not_found`.
 * - 429 `rate_limited`: past the address's hourly allowance.
 * - 502 `upstream`: FDC failed.
 * - 503 `food_search_off`: `FDC_API_KEY` isn't set.
 */
export type OnlineFoodErrorCode =
  | "bad_request"
  | "not_found"
  | "rate_limited"
  | "upstream"
  | "food_search_off";

export type OnlineFoodError = { error: OnlineFoodErrorCode };
