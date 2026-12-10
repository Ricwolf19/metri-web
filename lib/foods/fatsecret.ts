import "server-only";

import {
  fatSecretErrorCode,
  normalizeFood,
  normalizeSearch,
  type FoodDetail,
  type FoodSearchPage,
} from "./normalize";
import { createTtlCache } from "./ttl-cache";

/**
 * The FatSecret Platform API, server-side only: the key never leaves this
 * server, and the app reaches FatSecret only through `GET /api/foods/*`
 * (`lib/foods/AGENTS.md`).
 *
 * OAuth 2.0 client credentials: one token per warm instance, kept until five
 * minutes before it expires (FatSecret's last a day) and shared by concurrent
 * requests. FatSecret only hands a token to an allow-listed IP address, so the
 * server's egress must be on the key's list.
 *
 * Results are kept briefly in memory (`createTtlCache`): ten minutes for a
 * search, an hour for a food. FatSecret's terms allow keeping its content up
 * to 24 hours (only ids are storable for good), and a busy query is asked once
 * instead of once per lifter.
 */

const TOKEN_URL = "https://oauth.fatsecret.com/connect/token";
const API_URL = "https://platform.fatsecret.com/rest";
/** The free tier's scope: `foods.search` (v1) and `food.get` (v4). */
const SCOPE = "basic";
const UPSTREAM_TIMEOUT_MS = 8_000;
const TOKEN_MARGIN_MS = 5 * 60_000;
/** A day, FatSecret's token lifetime, when its answer leaves `expires_in` out. */
const TOKEN_FALLBACK_MS = 24 * 60 * 60_000;
const PER_PAGE = 20;

/** FatSecret's error codes this client acts on (its "Error Codes" guide). */
const INVALID_TOKEN = 13;
const INVALID_ID = 106;

/** A refusal or failure upstream: the HTTP status and FatSecret's own code when it gave one. */
export class FatSecretError extends Error {
  constructor(
    readonly status: number,
    readonly code: number | null,
  ) {
    super(
      `FatSecret answered ${status}${code == null ? "" : ` (code ${code})`}`,
    );
    this.name = "FatSecretError";
  }
}

/** What a lookup found, or `off`: the keys are not set, so food search is off. */
export type Lookup<T> = { status: "off" } | { status: "ok"; value: T };

const credentials = (): { id: string; secret: string } | null => {
  const id = process.env.FATSECRET_CLIENT_ID?.trim();
  const secret = process.env.FATSECRET_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
};

let token: { value: string; expiresAt: number } | null = null;
let pending: Promise<string> | null = null;

const requestToken = async (id: string, secret: string): Promise<string> => {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: SCOPE,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  const body = (await res.json().catch(() => null)) as {
    access_token?: unknown;
    expires_in?: unknown;
  } | null;
  const value = body?.access_token;
  if (!res.ok || typeof value !== "string") {
    throw new FatSecretError(res.status, fatSecretErrorCode(body));
  }
  const expiresIn =
    typeof body?.expires_in === "number"
      ? body.expires_in * 1000
      : TOKEN_FALLBACK_MS;
  token = { value, expiresAt: Date.now() + expiresIn - TOKEN_MARGIN_MS };
  return value;
};

const accessToken = (id: string, secret: string): Promise<string> => {
  if (token && Date.now() < token.expiresAt)
    return Promise.resolve(token.value);
  pending ??= requestToken(id, secret).finally(() => {
    pending = null;
  });
  return pending;
};

/** One GET on the REST API, retried once with a new token if FatSecret refused the old one. */
const call = async (
  path: string,
  params: Record<string, string>,
  retried = false,
): Promise<unknown> => {
  const keys = credentials();
  if (!keys) throw new Error("FatSecret is not configured");
  const bearer = await accessToken(keys.id, keys.secret);
  const res = await fetch(
    `${API_URL}/${path}?${new URLSearchParams({ ...params, format: "json" })}`,
    {
      headers: { Authorization: `Bearer ${bearer}` },
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    },
  );
  const body: unknown = await res.json().catch(() => null);
  const code = fatSecretErrorCode(body);
  if (code === INVALID_TOKEN && !retried) {
    token = null;
    return call(path, params, true);
  }
  if (!res.ok || code != null) throw new FatSecretError(res.status, code);
  return body;
};

const searches = createTtlCache<FoodSearchPage>({
  ttlMs: 10 * 60_000,
  max: 500,
});
const foods = createTtlCache<FoodDetail | null>({
  ttlMs: 60 * 60_000,
  max: 1000,
});

/** A page of `foods.search` for `query` (already trimmed and capped by the route). */
export const searchFoods = async (
  query: string,
  page: number,
): Promise<Lookup<FoodSearchPage>> => {
  if (!credentials()) return { status: "off" };
  const key = `${page}|${query.toLowerCase()}`;
  const hit = searches.get(key);
  if (hit) return { status: "ok", value: hit };
  const value = normalizeSearch(
    await call("foods/search/v1", {
      search_expression: query,
      page_number: String(page),
      max_results: String(PER_PAGE),
    }),
  );
  searches.set(key, value);
  return { status: "ok", value };
};

/**
 * One food per 100 g with its weighed servings; `null` when FatSecret knows no
 * such id, or gives no serving a weight to scale from (the app saves foods per
 * 100 g, so it could only guess).
 */
export const getFood = async (
  id: string,
): Promise<Lookup<FoodDetail | null>> => {
  if (!credentials()) return { status: "off" };
  const hit = foods.get(id);
  if (hit !== undefined) return { status: "ok", value: hit };
  let value: FoodDetail | null;
  try {
    value = normalizeFood(await call("food/v4", { food_id: id }));
  } catch (error) {
    if (!(error instanceof FatSecretError) || error.code !== INVALID_ID) {
      throw error;
    }
    value = null;
  }
  foods.set(id, value);
  return { status: "ok", value };
};
