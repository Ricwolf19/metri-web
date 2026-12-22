import type { Locale } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";
import { type CalcRouteId, routePath } from "@/lib/i18n/routes";

import type { FoodCategory } from "./types";

/**
 * The public food library (`/foods`, `/es/alimentos`): the app's catalogue as
 * pages. Everything here is the site's own (the order, the labels, the paths,
 * the links) and client-safe; the foods themselves are in `catalog.ts`,
 * server-only.
 */

/** The day the library's content last changed: its sitemap `<lastmod>`. Move
 * it when a copy from the app (`scripts/sync-foods.ts`) changes the foods. */
export const FOODS_UPDATED_ON = "2026-12-21";

/** How many foods the catalogue holds (146 staples + 5,183 FNDDS foods), for
 * copy that must not load it; `lib/foods/catalog.test.ts` holds it to the data. */
export const FOOD_COUNT = 5329;

/** The categories in the app's order (app `FOOD_CATEGORIES`). */
export const FOOD_CATEGORIES: readonly FoodCategory[] = [
  "protein",
  "dairy",
  "legumes",
  "grains",
  "vegetables",
  "fruit",
  "fats",
  "other",
];

export const isFoodCategory = (value: unknown): value is FoodCategory =>
  (FOOD_CATEGORIES as readonly unknown[]).includes(value);

/** The app's names for them (app `food.category.*`). */
export const FOOD_CATEGORY_KEY: Record<FoodCategory, TranslationKey> = {
  protein: "foods.category.protein",
  dairy: "foods.category.dairy",
  legumes: "foods.category.legumes",
  grains: "foods.category.grains",
  vegetables: "foods.category.vegetables",
  fruit: "foods.category.fruit",
  fats: "foods.category.fats",
  other: "foods.category.other",
};

/** A food's page: the same id in both languages, under each one's index. */
export const foodPath = (id: string, locale: Locale): string =>
  `${routePath("foods", locale)}/${id}`;

/** The segment the category pages sit under, per language. */
export const CATEGORY_SEGMENT: Record<Locale, string> = {
  en: "category",
  es: "categoria",
};

/** How many foods a category page (and a browse page) lists; past that, it
 * goes on at `/<page>`. Divisible by 2, 3 and 4, for a list that may grid. */
export const CATEGORY_PAGE_SIZE = 60;

/** A category's page (`/foods/category/protein`, its later pages `/2`, `/3`…). */
export const categoryPath = (
  category: FoodCategory,
  locale: Locale,
  page = 1,
): string =>
  `${routePath("foods", locale)}/${CATEGORY_SEGMENT[locale]}/${category}${page > 1 ? `/${page}` : ""}`;

/** How many pages a category of `count` foods takes. */
export const categoryPages = (count: number): number =>
  Math.max(1, Math.ceil(count / CATEGORY_PAGE_SIZE));

/** The index's anchor for a category's staples. */
export const categorySectionId = (category: FoodCategory): string =>
  `foods-${category}`;

/** The guides and calculators a food page sends its reader on to. */
export const foodLinks = (
  category: FoodCategory,
): { docs: string[]; calcs: CalcRouteId[] } => ({
  docs: [
    "tracking-food",
    "macros",
    ...(category === "protein" || category === "dairy" || category === "legumes"
      ? []
      : ["diet-quality"]),
    "food-swaps",
  ],
  calcs: [
    "macros",
    "tdee",
    ...(category === "protein" || category === "dairy" || category === "legumes"
      ? (["protein"] as const)
      : (["deficit"] as const)),
  ],
});

/** USDA's page for a food, by its FoodData Central id. */
export const fdcUrl = (fdcId: number): string =>
  `https://fdc.nal.usda.gov/food-details/${fdcId}/nutrients`;

/**
 * Whether search engines index the packaged products' pages
 * (`/foods/p/<code>`). Off for now (owner's call, 2026-12-21): 15,000 labels
 * with little text beside their numbers read as thin content. Flip it to
 * `true` to drop their `noindex` and list them in the sitemap.
 */
export const PACKAGED_INDEXABLE = false;

/** The segment a packaged product's page sits under, the same in both languages. */
export const PACKAGED_SEGMENT = "p";

/** A packaged product's page, by its canonical barcode (`/foods/p/7501055300075`). */
export const packagedPath = (code: string, locale: Locale): string =>
  `${routePath("foods", locale)}/${PACKAGED_SEGMENT}/${code}`;

/** Open Food Facts, credited under a list of its products. */
export const OFF_URL = "https://world.openfoodfacts.org";

/** Open Food Facts' page for a product, its data's source and credit. */
export const offProductUrl = (code: string): string =>
  `${OFF_URL}/product/${code}`;

/** The source a packaged product's numbers come from, as Copy names it. */
export const PACKAGED_SOURCE = "Open Food Facts (ODbL)";
