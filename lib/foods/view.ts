import "server-only";

import type { Metadata } from "next";

import { createT, type Locale } from "@/lib/i18n/config";
import { pageTitle, socialMetadata } from "@/lib/seo/pages";

import {
  catalogFood,
  foodName,
  foodsInCategory,
  isStaple,
  portionLabels,
  STAPLES,
} from "./catalog";
import { formatNumber } from "./amount-text";
import {
  categoryPages,
  categoryPath,
  FOOD_CATEGORIES,
  FOOD_CATEGORY_KEY,
  foodPath,
  isFoodCategory,
} from "./library";
import type { CatalogFood, FoodCategory } from "./types";

/** What a client panel needs of a catalogue food, and nothing else. */
export const panelFood = (food: CatalogFood, locale: Locale) => ({
  name: foodName(food, locale),
  per100: {
    kcal: food.kcal,
    proteinG: food.proteinG,
    carbsG: food.carbsG,
    fatG: food.fatG,
    fiberG: food.fiberG,
    sugarsG: food.sugarsG,
    satFatG: food.satFatG,
    sodiumMg: food.sodiumMg,
  },
  servingG: food.servingG,
  portions: portionLabels(food, locale),
  source: foodSource(food),
  sourceRecord: `FDC ID ${food.fdcId}`,
});

/** The USDA dataset a food comes from, as the credit names it. */
export const foodSource = (food: CatalogFood): string =>
  `USDA FoodData Central (${isStaple(food) ? "SR Legacy" : "FNDDS 2021–2023"})`;

/** The staples' pages are drawn at build, both languages; an FNDDS food's on
 * its first visit, then kept (Cache Components saves a page rendered with
 * params outside these, so 5,000 foods never slow the build). */
export const foodStaticParams = () => STAPLES.map(({ id }) => ({ id }));

/** Every category page, its later pages too. */
export const categoryStaticParams = () =>
  FOOD_CATEGORIES.map((category) => ({ category }));

export const categoryPageParams = () =>
  FOOD_CATEGORIES.flatMap((category) =>
    Array.from(
      { length: categoryPages(foodsInCategory(category).length) - 1 },
      (_, i) => ({ category, page: String(i + 2) }),
    ),
  );

/** A page number in a category's range, or null. */
export const pageIn = (category: FoodCategory, raw: string): number | null => {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 2 && n <= categoryPages(foodsInCategory(category).length)
    ? n
    : null;
};

const alternates = (path: (l: Locale) => string, locale: Locale) => ({
  canonical: path(locale),
  languages: { en: path("en"), es: path("es"), "x-default": path("en") },
});

/** A food page's title, description, alternates and social tags (never the query). */
export const foodMetadata = (id: string, locale: Locale): Metadata => {
  const food = catalogFood(id);
  if (!food) return {};
  const t = createT(locale);
  const name = foodName(food, locale);
  const title = t("foods.pageTitle", { name });
  const description = t("foods.pageDescription", {
    name,
    kcal: formatNumber(food.kcal, locale, 0),
    protein: formatNumber(food.proteinG, locale, 1),
    carbs: formatNumber(food.carbsG, locale, 1),
    fat: formatNumber(food.fatG, locale, 1),
  });
  const path = foodPath(id, locale);
  return {
    title: pageTitle(title),
    description,
    alternates: alternates((l) => foodPath(id, l), locale),
    ...socialMetadata({ path, locale, title, description, type: "article" }),
  };
};

/** A category page's metadata; a later page says its number and keeps its own canonical. */
export const categoryMetadata = (
  raw: string,
  locale: Locale,
  page = 1,
): Metadata => {
  if (!isFoodCategory(raw)) return {};
  const t = createT(locale);
  const category = t(FOOD_CATEGORY_KEY[raw]);
  const count = foodsInCategory(raw).length;
  const total = categoryPages(count);
  const base = t("foods.categoryTitle", { category });
  const title =
    page > 1 ? `${base} (${t("foods.pageOf", { n: page, total })})` : base;
  const description = t("foods.categoryDescription", {
    n: formatNumber(count, locale, 0),
    category: category.toLowerCase(),
  });
  const path = categoryPath(raw, locale, page);
  return {
    title: pageTitle(title),
    description,
    alternates: alternates((l) => categoryPath(raw, l, page), locale),
    ...socialMetadata({ path, locale, title, description }),
  };
};
