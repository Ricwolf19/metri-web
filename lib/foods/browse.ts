import type { TranslationKey } from "@/lib/i18n/en";

/**
 * The food library's browse state beside the path's category: the search,
 * the sort and "staples only", as the URL carries them (`?q=`, `?sort=`,
 * `?staples=1`) and as `GET /api/foods/catalog` reads them. Client-safe.
 */

/** The orders a list can take. `default` is the shelf's own (staples first,
 * then A to Z), or the search's ranking while there is a query. */
export const FOOD_SORTS = [
  "default",
  "name",
  "kcal-asc",
  "kcal-desc",
  "protein-desc",
] as const;

export type FoodSort = (typeof FOOD_SORTS)[number];

export const isFoodSort = (value: unknown): value is FoodSort =>
  (FOOD_SORTS as readonly unknown[]).includes(value);

export const FOOD_SORT_KEY: Record<FoodSort, TranslationKey> = {
  default: "foods.sort.default",
  name: "foods.sort.name",
  "kcal-asc": "foods.sort.kcalAsc",
  "kcal-desc": "foods.sort.kcalDesc",
  "protein-desc": "foods.sort.proteinDesc",
};

/** The number a sort orders by, so the list can light that column. */
export const SORT_COLUMN: Record<FoodSort, "kcal" | "protein" | null> = {
  default: null,
  name: null,
  "kcal-asc": "kcal",
  "kcal-desc": "kcal",
  "protein-desc": "protein",
};

export type FoodBrowse = { q: string; sort: FoodSort; staples: boolean };

export const DEFAULT_BROWSE: FoodBrowse = {
  q: "",
  sort: "default",
  staples: false,
};

/** Whether the page's own server-rendered list answers this state. */
export const isDefaultBrowse = (b: FoodBrowse): boolean =>
  !b.q.trim() && b.sort === "default" && !b.staples;

/** The state a URL's query asks for; anything unknown reads as the default. */
export const browseFromParams = (params: {
  get: (name: string) => string | null;
}): FoodBrowse => {
  const sort = params.get("sort");
  return {
    q: params.get("q") ?? "",
    sort: isFoodSort(sort) ? sort : "default",
    staples: params.get("staples") === "1",
  };
};

/** The query string for a state, `""` for the default (no `?`). */
export const browseQuery = (b: FoodBrowse): string => {
  const params = new URLSearchParams();
  const q = b.q.trim();
  if (q) params.set("q", q);
  if (b.sort !== "default") params.set("sort", b.sort);
  if (b.staples) params.set("staples", "1");
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};
