import "server-only";

import { cacheLife } from "next/cache";

import type { Locale } from "@/lib/i18n/config";

import type { FoodSort } from "./browse";
import { catalogFoods, foodName, foodsInCategory, isStaple } from "./catalog";
import { CATEGORY_PAGE_SIZE, FOOD_CATEGORIES } from "./library";
import { fold, searchFoods } from "./search";
import type { CatalogFood, FoodCategory } from "./types";

/**
 * `GET /api/foods/catalog?q=&locale=`: the bundled catalogue searched with the
 * app's ranking (`search.ts`), top matches only, with their numbers per
 * 100 g so the list draws without another request. With `category`, `sort`,
 * `staples` or `page` it is the library's browse (`browseCatalog`): one page
 * of the filtered, ordered foods and every category's count.
 */

/** One hit, as the index lists it. */
export type CatalogHit = {
  id: string;
  name: string;
  category: FoodCategory;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type CatalogSearch = { q: string; foods: CatalogHit[]; total: number };

/** How many hits an answer carries. */
export const CATALOG_LIMIT = 40;

/** Past this, a query is a paste, not a search. */
export const QUERY_MAX = 80;

type Entry = { food: CatalogFood; name: string; alt: string };
const lists = new Map<Locale, readonly Entry[]>();

/** The catalogue as the search reads it in a language: the same list every
 * call, so its index is built once per server. */
const searchable = (locale: Locale): readonly Entry[] => {
  let list = lists.get(locale);
  if (!list) {
    const other: Locale = locale === "en" ? "es" : "en";
    list = catalogFoods().map((food) => ({
      food,
      name: foodName(food, locale),
      alt: foodName(food, other),
    }));
    lists.set(locale, list);
  }
  return list;
};

/** The normalised query an answer is cached by. */
export const queryKey = (q: string): string =>
  fold(q).replace(/\s+/g, " ").trim().slice(0, QUERY_MAX);

/** A browse: the filters beside the path's category, as the route read them. */
export type BrowseRequest = {
  key: string;
  locale: Locale;
  category: FoodCategory | null;
  sort: FoodSort;
  staples: boolean;
  page: number;
};

/** One page of a browse, and how the filters spread over the categories. */
export type CatalogBrowse = {
  q: string;
  foods: CatalogHit[];
  total: number;
  page: number;
  pages: number;
  /** Per category, the foods the query and "staples only" leave (any page). */
  counts: Record<FoodCategory, number>;
};

const hit = ({ food, name }: Entry): CatalogHit => ({
  id: food.id,
  name,
  category: food.category,
  kcal: food.kcal,
  proteinG: food.proteinG,
  carbsG: food.carbsG,
  fatG: food.fatG,
});

/** The shelf's own order (staples first, then A to Z), as the category pages
 * list it, so a browse in the default order pages as they do. */
const shelfOrder = (locale: Locale): readonly Entry[] => {
  const byId = new Map(searchable(locale).map((e) => [e.food.id, e]));
  return FOOD_CATEGORIES.flatMap((c) =>
    foodsInCategory(c).map((f) => byId.get(f.id) as Entry),
  );
};

const ORDER: Record<
  Exclude<FoodSort, "default">,
  (locale: Locale) => (a: Entry, b: Entry) => number
> = {
  name: (locale) => (a, b) => a.name.localeCompare(b.name, locale),
  "kcal-asc": (locale) => (a, b) =>
    a.food.kcal - b.food.kcal || a.name.localeCompare(b.name, locale),
  "kcal-desc": (locale) => (a, b) =>
    b.food.kcal - a.food.kcal || a.name.localeCompare(b.name, locale),
  "protein-desc": (locale) => (a, b) =>
    b.food.proteinG - a.food.proteinG || a.name.localeCompare(b.name, locale),
};

export const browseCatalog = async ({
  key,
  locale,
  category,
  sort,
  staples,
  page,
}: BrowseRequest): Promise<CatalogBrowse> => {
  "use cache";
  cacheLife("max");
  // The query's ranking, or the shelf's order without one.
  let entries = key ? searchFoods(searchable(locale), key) : shelfOrder(locale);
  if (staples) entries = entries.filter((e) => isStaple(e.food));
  const counts = Object.fromEntries(
    FOOD_CATEGORIES.map((c) => [c, 0]),
  ) as Record<FoodCategory, number>;
  for (const e of entries) counts[e.food.category] += 1;
  if (category) entries = entries.filter((e) => e.food.category === category);
  if (sort !== "default") entries = [...entries].sort(ORDER[sort](locale));
  const pages = Math.max(1, Math.ceil(entries.length / CATEGORY_PAGE_SIZE));
  const at = Math.min(Math.max(1, page), pages);
  return {
    q: key,
    total: entries.length,
    page: at,
    pages,
    counts,
    foods: entries
      .slice((at - 1) * CATEGORY_PAGE_SIZE, at * CATEGORY_PAGE_SIZE)
      .map(hit),
  };
};

export const searchCatalog = async (
  key: string,
  locale: Locale,
): Promise<CatalogSearch> => {
  "use cache";
  cacheLife("max");
  const hits = searchFoods(searchable(locale), key);
  return {
    q: key,
    total: hits.length,
    foods: hits.slice(0, CATALOG_LIMIT).map(hit),
  };
};
