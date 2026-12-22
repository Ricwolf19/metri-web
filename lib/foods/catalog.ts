import "server-only";

import type { Locale } from "@/lib/i18n/config";

import { fnddsRows } from "./data/fndds.data";
import { FOODS } from "./data/foods.data";
import { portionText } from "./data/portions";
import type { PortionLabel } from "./amounts";
import { FOOD_CATEGORIES } from "./library";
import type { CatalogFood, FnddsRow, FoodCategory } from "./types";

/**
 * The whole catalogue on the server: the 146 curated staples and the 5,183
 * FNDDS foods, copied from the app (`scripts/sync-foods.ts`). The only module
 * that reads `lib/foods/data`, and `server-only`, so a megabyte of foods never
 * reaches a client bundle: pages pass the client only what they draw.
 */

const FNDDS = "fndds-";

/** One FNDDS row as a food (app `fromRow`). */
const fromRow = (r: FnddsRow): CatalogFood => ({
  id: `${FNDDS}${r[0]}`,
  fdcId: r[1],
  en: r[2],
  es: r[3],
  category: r[4],
  kcal: r[5],
  proteinG: r[6],
  carbsG: r[7],
  fatG: r[8],
  fiberG: r[9],
  sugarsG: r[10],
  satFatG: r[11],
  sodiumMg: r[12],
  servingG: r[13],
  portions: r[14].map(([grams, text]) => ({ grams, text })),
});

/** The curated staples, in the app's order. */
export const STAPLES: readonly CatalogFood[] = FOODS;

const STAPLE_BY_ID = new Map(FOODS.map((f) => [f.id, f]));

type Loaded = {
  all: readonly CatalogFood[];
  byId: ReadonlyMap<string, CatalogFood>;
};
let loaded: Loaded | null = null;

/** Built once per server process, the first time something needs an FNDDS food. */
const load = (): Loaded => {
  if (!loaded) {
    const all = [...FOODS, ...fnddsRows().map(fromRow)];
    loaded = { all, byId: new Map(all.map((f) => [f.id, f])) };
  }
  return loaded;
};

/** Every food, the staples first. */
export const catalogFoods = (): readonly CatalogFood[] => load().all;

/** A food by id; a staple never builds the rest. */
export const catalogFood = (id: string): CatalogFood | null =>
  (id.startsWith(FNDDS) ? load().byId.get(id) : STAPLE_BY_ID.get(id)) ?? null;

export const isStaple = (food: CatalogFood): boolean =>
  STAPLE_BY_ID.has(food.id);

/** The food's name in a language. */
export const foodName = (food: CatalogFood, locale: Locale): string =>
  locale === "es" ? food.es : food.en;

/** The food's household portions in a language (app `portionLabels`). */
export const portionLabels = (
  food: CatalogFood,
  locale: Locale,
): PortionLabel[] =>
  food.portions.map((p) => ({
    grams: p.grams,
    label: portionText(p.text, locale),
  }));

const byCategory = new Map<FoodCategory, readonly CatalogFood[]>();

/** A category's foods: its staples first, then the FNDDS foods A to Z (English). */
export const foodsInCategory = (
  category: FoodCategory,
): readonly CatalogFood[] => {
  let foods = byCategory.get(category);
  if (!foods) {
    const all = catalogFoods().filter((f) => f.category === category);
    const staples = all.filter(isStaple);
    const rest = all
      .filter((f) => !isStaple(f))
      .sort((a, b) => a.en.localeCompare(b.en, "en"));
    foods = [...staples, ...rest];
    byCategory.set(category, foods);
  }
  return foods;
};

/** Each category's size, whole and in staples (the library's filter counts). */
export const categoryCounts = (): Record<
  FoodCategory,
  { all: number; staples: number }
> =>
  Object.fromEntries(
    FOOD_CATEGORIES.map((c) => [
      c,
      { all: foodsInCategory(c).length, staples: staplesIn(c).length },
    ]),
  ) as Record<FoodCategory, { all: number; staples: number }>;

/** The staples of a category, in the app's order. */
export const staplesIn = (category: FoodCategory): CatalogFood[] =>
  STAPLES.filter((f) => f.category === category);

/**
 * Up to `n` foods beside this one on its shelf: the staples of its category
 * first (closest in energy first), then the FNDDS foods that share its first
 * word, closest in energy first.
 */
export const relatedFoods = (food: CatalogFood, n = 6): CatalogFood[] => {
  const head = food.en.split(/[\s,]+/)[0]?.toLowerCase() ?? "";
  const near = (a: CatalogFood, b: CatalogFood) =>
    Math.abs(a.kcal - food.kcal) - Math.abs(b.kcal - food.kcal) ||
    a.en.localeCompare(b.en, "en");
  const sameWord = foodsInCategory(food.category).filter(
    (f) =>
      f.id !== food.id &&
      !isStaple(f) &&
      f.en.split(/[\s,]+/)[0]?.toLowerCase() === head,
  );
  const staples = staplesIn(food.category).filter((f) => f.id !== food.id);
  const picked = isStaple(food)
    ? [...staples.sort(near), ...sameWord.sort(near)]
    : [...sameWord.sort(near), ...staples.sort(near)];
  return picked.slice(0, n);
};
