/**
 * USDA FoodData Central's answers, read into the small shapes
 * `GET /api/foods/search` and `GET /api/foods/<fdcId>` send the app and this
 * site. Pure: no fetch, no env, no clock — the `fixtures/fdc-*.json` files are
 * FDC's own responses, and `fixtures/app-*.json` this module's output for
 * them (the app's tests read those).
 *
 * FDC states every food's nutrients per 100 g (a Branded food's too, worked
 * out from its label), so a hit is per its serving and a food per 100 g. A
 * number FDC leaves out is null here, never 0, and a row that cannot be read
 * is left out, never guessed.
 */

/** The FDC data types the search asks for, as FDC spells them. */
export const FDC_DATA_TYPES = [
  "Branded",
  "Foundation",
  "SR Legacy",
  "Survey (FNDDS)",
] as const;
export type FdcDataType = (typeof FDC_DATA_TYPES)[number];

/** A search hit: what its serving holds (a generic food's is 100 g). */
export type FoodSummary = {
  /** FDC's `fdcId`, as a string of digits. */
  id: string;
  source: "usda";
  dataType: FdcDataType;
  name: string;
  /** A Branded food's brand (`brandName`, else `brandOwner`); null otherwise. */
  brand: string | null;
  /** Kept for the app's reader: FDC has no restaurant foods, so always false. */
  restaurant: boolean;
  /** The amount the numbers are for: "1 container" at 150 g, or "100 g". */
  serving: { text: string; grams: number | null };
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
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
  source: "usda";
  dataType: FdcDataType;
  name: string;
  brand: string | null;
  restaurant: boolean;
  per100: Per100;
  /** The grams of the food's own serving: the label's, else its first portion, else 100. */
  servingG: number;
  /** Every portion FDC weighs, in its order: "1 container" at 156 g. */
  servings: { text: string; grams: number }[];
};

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const list = (value: unknown): Json[] =>
  Array.isArray(value) ? value.filter(isObject) : [];

const num = (value: unknown): number | null => {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim()
    ? value.trim().replace(/\s+/g, " ")
    : null;

const round = (n: number, places: number): number => {
  const f = 10 ** places;
  return Math.round(n * f) / f;
};

const LETTERS = /\p{L}/u;
const LOWER = /\p{Ll}/u;

/** Words FDC writes in capitals ("GREEK YOGURT") read in sentence case: "Greek yogurt". */
export const sentenceCase = (s: string): string =>
  LETTERS.test(s) && !LOWER.test(s)
    ? s.toLowerCase().replace(/\p{L}/u, (c) => c.toUpperCase())
    : s;

/** A brand in capitals ("TRADER JOE'S") reads in title case: "Trader Joe's". */
export const titleCase = (s: string): string =>
  LETTERS.test(s) && !LOWER.test(s)
    ? s
        .toLowerCase()
        .replace(
          /(^|[\s\-/(&.])(\p{L})/gu,
          (_, sep, c) => sep + c.toUpperCase(),
        )
    : s;

/** A label's household words, lower case ("1 CONTAINER" → "1 container"; FDC's "ONZ" is oz). */
const household = (s: string): string =>
  (LOWER.test(s) ? s : s.toLowerCase()).replace(/\bonz\b/gi, "oz");

const dataTypeOf = (value: unknown): FdcDataType | null =>
  FDC_DATA_TYPES.find((t) => t === value) ?? null;

/** The nutrient ids this reader takes, with the fallbacks FDC uses for some data types. */
const ENERGY_KCAL = [1008, 2048, 2047] as const; // Energy, then Atwater Specific, then General
const ENERGY_KJ = 1062;
const KJ_PER_KCAL = 4.184;
const NUTRIENTS = {
  proteinG: [1003],
  fatG: [1004, 1085], // Total lipid, then Total fat (NLEA)
  carbsG: [1005, 1050], // by difference, then by summation
  fiberG: [1079],
  sugarsG: [2000, 1063], // Sugars, total including NLEA, then Sugars, Total
  satFatG: [1258],
  sodiumMg: [1093],
} as const;

/** One amount per nutrient id, per 100 g, from either of FDC's two layouts. */
type Amounts = Map<number, { value: number; unit: string }>;

/**
 * A search hit writes `{ nutrientId, value, unitName }`; a food
 * `{ nutrient: { id, unitName }, amount }`. Either reads into one map; a row
 * without a number is left out (FDC lists headings like "Proximates" too).
 */
const amountsOf = (rows: unknown): Amounts => {
  const amounts: Amounts = new Map();
  for (const row of list(rows)) {
    const nutrient = isObject(row.nutrient) ? row.nutrient : null;
    const id = num(row.nutrientId) ?? num(nutrient?.id);
    const value = num(row.value) ?? num(row.amount);
    const unit = (text(row.unitName) ?? text(nutrient?.unitName) ?? "")
      .toLowerCase()
      .trim();
    if (id == null || value == null || value < 0 || amounts.has(id)) continue;
    amounts.set(id, { value, unit });
  }
  return amounts;
};

/** The first of `ids` FDC states, converted to `unit` (g or mg) when it states another. */
const first = (
  amounts: Amounts,
  ids: readonly number[],
  unit: "g" | "mg",
): number | null => {
  for (const id of ids) {
    const found = amounts.get(id);
    if (!found) continue;
    if (found.unit === unit || found.unit === "") return found.value;
    if (found.unit === "mg" && unit === "g") return found.value / 1000;
    if (found.unit === "g" && unit === "mg") return found.value * 1000;
  }
  return null;
};

const energyOf = (amounts: Amounts): number | null => {
  for (const id of ENERGY_KCAL) {
    const found = amounts.get(id);
    if (found && found.unit !== "kj") return found.value;
  }
  const kj = amounts.get(ENERGY_KJ)?.value;
  return kj == null ? null : kj / KJ_PER_KCAL;
};

type Nutrition = {
  kcal: number | null;
} & { [K in keyof typeof NUTRIENTS]: number | null };

const nutritionOf = (amounts: Amounts): Nutrition => ({
  kcal: energyOf(amounts),
  proteinG: first(amounts, NUTRIENTS.proteinG, "g"),
  fatG: first(amounts, NUTRIENTS.fatG, "g"),
  carbsG: first(amounts, NUTRIENTS.carbsG, "g"),
  fiberG: first(amounts, NUTRIENTS.fiberG, "g"),
  sugarsG: first(amounts, NUTRIENTS.sugarsG, "g"),
  satFatG: first(amounts, NUTRIENTS.satFatG, "g"),
  sodiumMg: first(amounts, NUTRIENTS.sodiumMg, "mg"),
});

/** A Branded label's serving in grams: FDC writes g or ml (or GRM, MLT); null otherwise. */
const labelGrams = (food: Json): number | null => {
  const size = num(food.servingSize);
  const unit = text(food.servingSizeUnit)?.toLowerCase();
  if (size == null || size <= 0 || !unit) return null;
  return ["g", "grm", "ml", "mlt"].includes(unit) ? size : null;
};

const identity = (food: Json) => {
  const id = num(food.fdcId);
  const dataType = dataTypeOf(food.dataType);
  const name = text(food.description);
  if (id == null || !Number.isInteger(id) || id <= 0 || !dataType || !name)
    return null;
  const brand =
    dataType === "Branded"
      ? (text(food.brandName) ?? text(food.brandOwner))
      : null;
  return {
    id: String(id),
    source: "usda" as const,
    dataType,
    name: sentenceCase(name),
    brand: brand ? titleCase(brand) : null,
    restaurant: false,
  };
};

const scaled = (per100: number | null, grams: number, places: number) =>
  per100 == null ? null : round((per100 * grams) / 100, places);

/** One hit of `/v1/foods/search`; null when it has no energy or no identity. */
const hitOf = (food: Json): FoodSummary | null => {
  const who = identity(food);
  if (!who) return null;
  const n = nutritionOf(amountsOf(food.foodNutrients));
  if (n.kcal == null) return null;
  const grams = who.dataType === "Branded" ? labelGrams(food) : null;
  const words = text(food.householdServingFullText);
  const serving =
    grams == null
      ? { text: "100 g", grams: 100 }
      : { text: words ? household(words) : `${round(grams, 1)} g`, grams };
  return {
    ...who,
    serving: { text: serving.text, grams: round(serving.grams, 1) },
    kcal: Math.round((n.kcal * serving.grams) / 100),
    proteinG: scaled(n.proteinG, serving.grams, 1),
    carbsG: scaled(n.carbsG, serving.grams, 1),
    fatG: scaled(n.fatG, serving.grams, 1),
  };
};

/** Hits a page of the search asks for. */
export const FDC_PAGE_SIZE = 20;

/** `/v1/foods/search`, read; `page` is the route's (from 0; FDC's `pageNumber` is this + 1). */
export const normalizeSearch = (
  body: unknown,
  page: number,
): FoodSearchPage => {
  const answer = isObject(body) ? body : {};
  const total = num(answer.totalHits) ?? 0;
  const foods = list(answer.foods).flatMap((food) => {
    const hit = hitOf(food);
    return hit ? [hit] : [];
  });
  return { foods, page, hasMore: (page + 1) * FDC_PAGE_SIZE < total };
};

const amountText = (n: number): string => String(round(n, 2));

/** A portion's words: FNDDS's `portionDescription`, else "1 container (7 oz)" from its parts. */
const portionText = (portion: Json): string | null => {
  const described = text(portion.portionDescription);
  if (described && !/quantity not specified/i.test(described)) return described;
  if (described) return null;
  const amount = num(portion.amount) ?? 1;
  const unit = isObject(portion.measureUnit)
    ? text(portion.measureUnit.name)
    : null;
  const modifier = text(portion.modifier);
  // RACC is a labelling reference amount, not a portion anyone measures.
  if (unit === "RACC") return null;
  const named = unit && unit !== "undetermined" ? unit : null;
  const words = [named, modifier && !/^\d+$/.test(modifier) ? modifier : null]
    .filter(Boolean)
    .join(" ");
  return words ? `${amountText(amount)} ${words}` : null;
};

const servingsOf = (food: Json, dataType: FdcDataType) => {
  if (dataType === "Branded") {
    const grams = labelGrams(food);
    if (grams == null) return [];
    const words = text(food.householdServingFullText);
    return [
      {
        text: words ? household(words) : `${round(grams, 1)} g`,
        grams: round(grams, 1),
      },
    ];
  }
  return list(food.foodPortions).flatMap((portion) => {
    const grams = num(portion.gramWeight);
    const words = portionText(portion);
    return grams != null && grams > 0 && words
      ? [{ text: words, grams: round(grams, 1) }]
      : [];
  });
};

/** A Branded label's per-serving numbers (`labelNutrients`), per 100 g: the fallback for a gap. */
const LABEL_KEYS: Record<keyof Nutrition, string> = {
  kcal: "calories",
  proteinG: "protein",
  fatG: "fat",
  carbsG: "carbohydrates",
  fiberG: "fiber",
  sugarsG: "sugars",
  satFatG: "saturatedFat",
  sodiumMg: "sodium",
};

const fromLabel = (food: Json, n: Nutrition): Nutrition => {
  const label = isObject(food.labelNutrients) ? food.labelNutrients : null;
  const grams = labelGrams(food);
  if (!label || grams == null) return n;
  const filled = { ...n };
  for (const key of Object.keys(LABEL_KEYS) as (keyof Nutrition)[]) {
    if (filled[key] != null) continue;
    const entry = label[LABEL_KEYS[key]];
    const value = isObject(entry) ? num(entry.value) : null;
    filled[key] = value == null || value < 0 ? null : (value * 100) / grams;
  }
  return filled;
};

const orNull = (n: number | null, places: number) =>
  n == null ? null : round(n, places);

/**
 * `/v1/food/{fdcId}`, read; null when it is not a food of the four types, or
 * it lacks the energy or one of the three macros (the app saves foods per
 * 100 g and would have to guess).
 */
export const normalizeFood = (body: unknown): FoodDetail | null => {
  const food = isObject(body) ? body : null;
  if (!food) return null;
  const who = identity(food);
  if (!who) return null;
  const n = fromLabel(food, nutritionOf(amountsOf(food.foodNutrients)));
  if (
    n.kcal == null ||
    n.proteinG == null ||
    n.carbsG == null ||
    n.fatG == null
  )
    return null;
  const servings = servingsOf(food, who.dataType);
  return {
    ...who,
    per100: {
      kcal: round(n.kcal, 1),
      proteinG: round(n.proteinG, 1),
      carbsG: round(n.carbsG, 1),
      fatG: round(n.fatG, 1),
      fiberG: orNull(n.fiberG, 1),
      sugarsG: orNull(n.sugarsG, 1),
      satFatG: orNull(n.satFatG, 1),
      sodiumMg: orNull(n.sodiumMg, 1),
    },
    servingG: servings[0]?.grams ?? 100,
    servings,
  };
};
