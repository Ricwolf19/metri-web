import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { tags } from "@/lib/cache/tags";

import {
  FDC_DATA_TYPES,
  FDC_PAGE_SIZE,
  normalizeFood,
  normalizeSearch,
  type FoodDetail,
  type FoodSearchPage,
} from "./normalize";

/**
 * USDA FoodData Central (api.nal.usda.gov/fdc), server-side only: the key
 * never leaves this server, and browsers and the app reach FDC only through
 * `GET /api/foods/*` (`lib/foods/AGENTS.md`).
 *
 * Every read is `use cache: remote`, keyed by its arguments (the folded query
 * and page, or the id) and tagged: FDC's data is public domain (CC0) and
 * changes with its releases, a few times a year, so an answer is reused for a
 * day and kept up to 30, across every instance. The key's allowance (1,000
 * requests an hour) is spent only on a miss. A failure throws inside the
 * scope, so it is never cached; a food FDC doesn't know is cached as null.
 */

const API_URL = "https://api.nal.usda.gov/fdc/v1";
const UPSTREAM_TIMEOUT_MS = 8_000;

/** FDC's data changes with its releases (a few a year): a day fresh, a month at most. */
const USDA_LIFE = {
  stale: 60 * 60,
  revalidate: 24 * 60 * 60,
  expire: 30 * 24 * 60 * 60,
} as const;

/** FDC refused or failed: its HTTP status (0 when it never answered). Never the query. */
export class FdcError extends Error {
  constructor(readonly status: number) {
    super(`FoodData Central answered ${status}`);
    this.name = "FdcError";
  }
}

/**
 * FDC's status in a failure, or null. An error thrown inside a `use cache`
 * scope reaches the caller rebuilt, not as the same class (its name and
 * message survive), so the status is read back from the message too.
 */
export const fdcStatus = (error: unknown): number | null => {
  if (error instanceof FdcError) return error.status;
  if (!(error instanceof Error) || error.name !== "FdcError") return null;
  const m = /answered (\d+)$/.exec(error.message);
  return m ? Number(m[1]) : null;
};

/** What a lookup found, or `off`: no key, so food search is off. */
export type Lookup<T> = { status: "off" } | { status: "ok"; value: T };

/**
 * The key: `FDC_API_KEY`, or in `next dev` only, USDA's shared `DEMO_KEY`
 * (30 requests an hour per address), so the search works on a fresh checkout.
 */
export const fdcKey = (): string | null => {
  const key = process.env.FDC_API_KEY?.trim();
  if (key) return key;
  return process.env.NODE_ENV === "development" ? "DEMO_KEY" : null;
};

/** One request to FDC, a POST when it has a `body`; the key goes in a header (api.data.gov's
 * `X-Api-Key`), never in a URL. */
const call = async (path: string, body?: object) => {
  const key = fdcKey();
  if (!key) throw new FdcError(503);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        "X-Api-Key": key,
        Accept: "application/json",
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    throw new FdcError(0);
  }
  return res;
};

const fetchSearch = async (
  query: string,
  page: number,
): Promise<FoodSearchPage> => {
  "use cache: remote";
  cacheLife(USDA_LIFE);
  cacheTag(tags.foods.usda, tags.foods.usdaSearch);
  // POST, never GET: FDC's gateway answers about half of the GET searches that
  // filter by `dataType` with a bare 400, however they are encoded.
  const res = await call("/foods/search", {
    query,
    pageSize: FDC_PAGE_SIZE,
    pageNumber: page + 1,
    dataType: FDC_DATA_TYPES,
  });
  const body: unknown = res.ok ? await res.json().catch(() => null) : null;
  if (!res.ok || body == null) throw new FdcError(res.status);
  return normalizeSearch(body, page);
};

const fetchFood = async (id: string): Promise<FoodDetail | null> => {
  "use cache: remote";
  cacheLife(USDA_LIFE);
  cacheTag(tags.foods.usda, tags.foods.usdaFood(id));
  const res = await call(`/food/${id}`);
  // FDC answers an id it doesn't know 404 with an empty body: a fact, cached.
  if (res.status === 404) return null;
  const body: unknown = res.ok ? await res.json().catch(() => null) : null;
  if (!res.ok || body == null) throw new FdcError(res.status);
  return normalizeFood(body);
};

/** The words as the cache keys them: lower case, so "Yogurt" and "yogurt" share an entry. */
export const searchKey = (query: string): string => query.toLowerCase();

/** A page of FDC's search for `query` (already trimmed and capped by the route). */
export const searchFoods = async (
  query: string,
  page: number,
): Promise<Lookup<FoodSearchPage>> =>
  fdcKey()
    ? { status: "ok", value: await fetchSearch(searchKey(query), page) }
    : { status: "off" };

/** One food per 100 g with its weighed portions; null when FDC has no such food, or it lacks
 * the energy or a macro. */
export const getFood = async (
  id: string,
): Promise<Lookup<FoodDetail | null>> =>
  fdcKey() ? { status: "ok", value: await fetchFood(id) } : { status: "off" };
