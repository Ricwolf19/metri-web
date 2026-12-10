/**
 * FatSecret's answers, read into the small shapes `GET /api/foods/*` sends the
 * app. Pure: no fetch, no env, no clock — the fixtures under `fixtures/` are
 * FatSecret's own documented responses.
 *
 * FatSecret writes every number as a string, a list of one as a bare object
 * and a list of none as a missing key; every reader here takes all three, and
 * a row it cannot read is left out, never guessed.
 */

/** A search hit: what one of FatSecret's servings holds, as its summary line says. */
export type FoodSummary = {
  /** FatSecret's `food_id`, storable indefinitely (their storable-data guide). */
  id: string;
  name: string;
  /** The brand or the chain; null for a generic food. */
  brand: string | null;
  /** The brand is a restaurant chain (`isRestaurant`). */
  restaurant: boolean;
  /** The amount the numbers are for: "1 sandwich", "100g"; its grams when the text says them. */
  serving: { text: string; grams: number | null };
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type FoodSearchPage = {
  foods: FoodSummary[];
  page: number;
  hasMore: boolean;
};

/** Per 100 g (a millilitre counts as a gram, as the app counts it). Null is unknown, never 0. */
export type Per100 = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number | null;
  sugarsG: number | null;
  satFatG: number | null;
  sodiumMg: number | null;
};

/** One food with what the app saves of it: per 100 g, and the servings that have a weight. */
export type FoodDetail = {
  id: string;
  name: string;
  brand: string | null;
  restaurant: boolean;
  per100: Per100;
  /** The grams of the serving the numbers were read from (`reference`). */
  servingG: number;
  /** Every serving FatSecret weighs, in its order: "1 sandwich" at 219 g. */
  servings: { text: string; grams: number }[];
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** FatSecret's "list": an array, one bare object, or nothing. */
const listOf = (value: unknown): Json[] =>
  Array.isArray(value)
    ? value.filter(isObject)
    : isObject(value)
      ? [value]
      : [];

/** A number FatSecret wrote as a string (or, rarely, a number); null when absent or junk. */
const num = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

const round = (n: number, places: number): number => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

/** Lower case, no accents, letters and digits only: "Domino's Pizza" → "dominospizza". */
const fold = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/**
 * Chains FatSecret lists as brands. Its search has no "restaurant" type (a
 * brand is a manufacturer, a store or a chain alike), so the flag is this list:
 * the common chains in Mexico and the US. A brand that STARTS with one counts
 * ("Domino's Pizza", "Starbucks Coffee").
 */
const RESTAURANT_CHAINS = [
  "Applebee's",
  "Arby's",
  "Auntie Anne's",
  "Baskin-Robbins",
  "Buffalo Wild Wings",
  "Burger King",
  "Carl's Jr.",
  "Chick-fil-A",
  "Chili's",
  "Chipotle",
  "Church's",
  "Cinnabon",
  "Dairy Queen",
  "Del Taco",
  "Denny's",
  "Domino's",
  "Dunkin'",
  "El Pollo Loco",
  "Five Guys",
  "Hardee's",
  "IHOP",
  "In-N-Out",
  "Jack in the Box",
  "Jersey Mike's",
  "Jimmy John's",
  "KFC",
  "Krispy Kreme",
  "Little Caesars",
  "McDonald's",
  "Olive Garden",
  "Panda Express",
  "Panera",
  "Papa John's",
  "Pizza Hut",
  "Popeyes",
  "Qdoba",
  "Shake Shack",
  "Sonic",
  "Starbucks",
  "Subway",
  "Taco Bell",
  "Tim Hortons",
  "Wendy's",
  "Whataburger",
  "Wingstop",
].map(fold);

export const isRestaurant = (brand: string | null): boolean => {
  if (!brand) return false;
  const folded = fold(brand);
  return RESTAURANT_CHAINS.some((chain) => folded.startsWith(chain));
};

/** "Per 1 sandwich - Calories: 590kcal | Fat: 34.00g | Carbs: 46.00g | Protein: 25.00g" */
const DESCRIPTION =
  /^Per (.+?) - Calories: ([\d.]+)\s*kcal \| Fat: ([\d.]+)\s*g \| Carbs: ([\d.]+)\s*g \| Protein: ([\d.]+)\s*g/i;

/** "100g", "250ml", "1.5 g": the grams a serving's text states (a millilitre as a gram). */
const gramsOf = (serving: string): number | null => {
  const m = /^([\d.]+)\s*(g|ml)$/i.exec(serving.trim());
  const n = m ? Number(m[1]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** A search hit's summary line, read; null when it is not the line FatSecret writes. */
export const parseDescription = (
  description: string,
): Omit<FoodSummary, "id" | "name" | "brand" | "restaurant"> | null => {
  const m = DESCRIPTION.exec(description.trim());
  if (!m) return null;
  const [kcal, fat, carbs, protein] = [m[2], m[3], m[4], m[5]].map(Number);
  if (![kcal, fat, carbs, protein].every(Number.isFinite)) return null;
  return {
    serving: { text: m[1], grams: gramsOf(m[1]) },
    kcal,
    proteinG: protein,
    carbsG: carbs,
    fatG: fat,
  };
};

const identity = (food: Json) => {
  const id = text(food.food_id);
  const name = text(food.food_name);
  if (!id || !name) return null;
  // A generic food carries no brand, whatever a stray field says.
  const brand = text(food.food_type) === "Brand" ? text(food.brand_name) : null;
  return { id, name, brand, restaurant: isRestaurant(brand) };
};

/** `foods.search` (v1), read. A hit whose summary line cannot be read is left out. */
export const normalizeSearch = (body: unknown): FoodSearchPage => {
  const foods = isObject(body) && isObject(body.foods) ? body.foods : {};
  const page = num(foods.page_number) ?? 0;
  const perPage = num(foods.max_results) ?? 0;
  const total = num(foods.total_results) ?? 0;
  const hits = listOf(foods.food).flatMap((food): FoodSummary[] => {
    const who = identity(food);
    const what = parseDescription(text(food.food_description) ?? "");
    return who && what ? [{ ...who, ...what }] : [];
  });
  return { foods: hits, page, hasMore: (page + 1) * perPage < total };
};

/** Ounces to grams, for a serving FatSecret weighs in oz. */
const OZ_G = 28.349523125;

/** A serving's weight in grams (ml counts as g); null when FatSecret gives none. */
const servingGrams = (serving: Json): number | null => {
  const amount = num(serving.metric_serving_amount);
  if (amount == null || amount <= 0) return null;
  const unit = text(serving.metric_serving_unit)?.toLowerCase();
  if (unit === "g" || unit === "ml") return amount;
  if (unit === "oz") return amount * OZ_G;
  return null;
};

type Weighed = { serving: Json; grams: number };

/**
 * The serving the per-100 numbers come from: FatSecret's default when it
 * flags one, else one that weighs exactly 100 g (no scaling at all), else the
 * first weighed one. Its energy and three macros must be stated.
 */
const reference = (weighed: readonly Weighed[]): Weighed | null => {
  const complete = weighed.filter(({ serving }) =>
    ["calories", "protein", "carbohydrate", "fat"].every(
      (key) => num(serving[key]) != null,
    ),
  );
  return (
    complete.find(({ serving }) => num(serving.is_default) === 1) ??
    complete.find(({ grams }) => grams === 100) ??
    complete[0] ??
    null
  );
};

/** `food.get` (v4), read; null when no serving has a weight to scale from, or the food is junk. */
export const normalizeFood = (body: unknown): FoodDetail | null => {
  const food = isObject(body) && isObject(body.food) ? body.food : null;
  if (!food) return null;
  const who = identity(food);
  if (!who) return null;
  const servings = isObject(food.servings) ? listOf(food.servings.serving) : [];
  const weighed = servings.flatMap((serving): Weighed[] => {
    const grams = servingGrams(serving);
    return grams ? [{ serving, grams }] : [];
  });
  const ref = reference(weighed);
  if (!ref) return null;
  const per = (key: string, places = 2): number | null => {
    const value = num(ref.serving[key]);
    return value == null ? null : round((value * 100) / ref.grams, places);
  };
  const per100: Per100 = {
    kcal: per("calories", 1) ?? 0,
    proteinG: per("protein") ?? 0,
    carbsG: per("carbohydrate") ?? 0,
    fatG: per("fat") ?? 0,
    fiberG: per("fiber"),
    sugarsG: per("sugar"),
    satFatG: per("saturated_fat"),
    sodiumMg: per("sodium", 1),
  };
  return {
    ...who,
    per100,
    servingG: round(ref.grams, 1),
    servings: weighed.map(({ serving, grams }) => ({
      text: text(serving.serving_description) ?? `${round(grams, 1)} g`,
      grams: round(grams, 1),
    })),
  };
};

/** FatSecret answers a refusal with a 200 and `{ error: { code, message } }`: its code, or null. */
export const fatSecretErrorCode = (body: unknown): number | null =>
  isObject(body) && isObject(body.error) ? num(body.error.code) : null;
