import "server-only";

import { cacheLife } from "next/cache";

import type { Locale } from "@/lib/i18n/config";

import type { FoodSort, FoodSource } from "./browse";
import { catalogFoods, foodName, foodsInCategory, isStaple } from "./catalog";
import { CATEGORY_PAGE_SIZE, FOOD_CATEGORIES } from "./library";
import {
  type PackagedEntry,
  packagedEntries,
  searchPackaged,
} from "./packaged";
import { fold, searchFoods } from "./search";
import type { CatalogFood, FoodCategory } from "./types";

/**
 * `GET /api/foods/catalog?q=&locale=`: the bundled catalogue searched with the
 * app's ranking (`search.ts`), top matches only, with their numbers per
 * 100 g so the list draws without another request. With `category`, `sort`,
 * `staples`, `source` or `page` it is the library's browse (`browseCatalog`):
 * one page of the filtered, ordered foods and every category's count.
 *
 * Both also search the packaged products sold in Mexico (`packaged.ts`, Open
 * Food Facts, ODbL) by name and brand, with the same folding, or by barcode
 * when the query is 8 to 14 digits: a separate group (`packaged`), never
 * mixed into the catalogue's list.
 *
 * The app asks it too, with `q` and `locale` only, so `CatalogSearch` is a
 * contract: add fields, never rename one.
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

/** One packaged product, as a list shows it: per 100 g (100 ml for a drink),
 * a macro its label doesn't state null. */
export type PackagedHit = {
  code: string;
  name: string;
  brand: string | null;
  perMl: boolean;
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
};

export type CatalogSearch = {
  q: string;
  foods: CatalogHit[];
  total: number;
  /** The packaged products the query finds, best first (top `PACKAGED_LIMIT`). */
  packaged: PackagedHit[];
  packagedTotal: number;
};

/** How many hits an answer carries. */
export const CATALOG_LIMIT = 40;

/** How many packaged products the group under the catalogue's hits shows. */
export const PACKAGED_LIMIT = 12;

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
  source: FoodSource;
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
  /** How many each source holds for the query (the Source filter's counts). */
  sources: { usda: number; packaged: number };
  /** With `source` packaged, this page of the products (`foods` empty, the
   * paging theirs); with `all` and a query, the top products under the list. */
  packaged: PackagedHit[];
  packagedTotal: number;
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

const packagedHit = ({ row }: PackagedEntry): PackagedHit => ({
  code: row.code,
  name: row.name,
  brand: row.brand,
  perMl: row.perMl,
  kcal: row.kcal ?? 0,
  proteinG: row.proteinG,
  carbsG: row.carbsG,
  fatG: row.fatG,
});

/** The packaged products a query finds, or every one (by name) without one. */
const packagedFor = (key: string): readonly PackagedEntry[] =>
  key ? searchPackaged(key) : byName();

let named: readonly PackagedEntry[] | null = null;
const byName = (): readonly PackagedEntry[] => {
  named ??= [...packagedEntries()].sort((a, b) =>
    a.name.localeCompare(b.name, "es"),
  );
  return named;
};

/** Unknown sorts last, whichever way. */
const last = (v: number | null, desc: boolean) =>
  v == null ? Number.NEGATIVE_INFINITY * (desc ? 1 : -1) : v;

const PACKAGED_ORDER: Record<
  Exclude<FoodSort, "default">,
  (a: PackagedEntry, b: PackagedEntry) => number
> = {
  name: (a, b) => a.name.localeCompare(b.name, "es"),
  "kcal-asc": (a, b) =>
    last(a.row.kcal, false) - last(b.row.kcal, false) ||
    a.name.localeCompare(b.name, "es"),
  "kcal-desc": (a, b) =>
    last(b.row.kcal, true) - last(a.row.kcal, true) ||
    a.name.localeCompare(b.name, "es"),
  "protein-desc": (a, b) =>
    last(b.row.proteinG, true) - last(a.row.proteinG, true) ||
    a.name.localeCompare(b.name, "es"),
};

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
  source,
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
  // Packaged products sit on no shelf and are no staple: a category page or
  // "staples only" lists none.
  const products = category || staples ? [] : packagedFor(key);
  const sources = { usda: entries.length, packaged: products.length };
  const paged = <T>(list: readonly T[]) => {
    const pages = Math.max(1, Math.ceil(list.length / CATEGORY_PAGE_SIZE));
    const at = Math.min(Math.max(1, page), pages);
    const slice = list.slice(
      (at - 1) * CATEGORY_PAGE_SIZE,
      at * CATEGORY_PAGE_SIZE,
    );
    return { total: list.length, page: at, pages, slice };
  };

  if (source === "packaged") {
    const ordered =
      sort === "default" ? products : [...products].sort(PACKAGED_ORDER[sort]);
    const { slice, ...paging } = paged(ordered);
    return {
      q: key,
      ...paging,
      counts,
      sources,
      foods: [],
      packaged: slice.map(packagedHit),
      packagedTotal: products.length,
    };
  }

  if (sort !== "default") entries = [...entries].sort(ORDER[sort](locale));
  const { slice, ...paging } = paged(entries);
  const group = source === "all" && key ? products : [];
  return {
    q: key,
    ...paging,
    counts,
    sources,
    foods: slice.map(hit),
    packaged: group.slice(0, PACKAGED_LIMIT).map(packagedHit),
    packagedTotal: group.length,
  };
};

export const searchCatalog = async (
  key: string,
  locale: Locale,
): Promise<CatalogSearch> => {
  "use cache";
  cacheLife("max");
  const hits = searchFoods(searchable(locale), key);
  const products = searchPackaged(key);
  return {
    q: key,
    total: hits.length,
    foods: hits.slice(0, CATALOG_LIMIT).map(hit),
    packaged: products.slice(0, PACKAGED_LIMIT).map(packagedHit),
    packagedTotal: products.length,
  };
};
