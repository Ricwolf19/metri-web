import { GRAM_UNIT, sameWeight } from "./amounts";
import type { CopyPer100 } from "./copy";
import type { OnlineFoodDetail, OnlineFoodErrorCode } from "./online-types";

/**
 * The library's side of the online search (FatSecret, through this site's
 * `/api/foods/search` and `/api/foods/<id>`; their contract is
 * `online-types.ts`, the proxy's shapes as read here). Pure and client-safe.
 */

/** The online search asks from this many letters on. */
export const ONLINE_MIN_CHARS = 3;

/** And waits this long after the typing stops: never faster. */
export const ONLINE_DEBOUNCE_MS = 500;

/** FatSecret's attribution, never translated (its terms). */
export const FATSECRET_CREDIT = "Powered by fatsecret Platform API";
export const FATSECRET_URL = "https://platform.fatsecret.com";

export type OnlineRead<T> =
  | { ok: true; data: T }
  | { ok: false; error: OnlineFoodErrorCode | "failed" };

const CODES: readonly string[] = [
  "bad_request",
  "unauthorized",
  "not_found",
  "rate_limited",
  "upstream",
  "food_search_off",
];

/** The error code a failed answer names, else "failed". */
export const errorOf = (body: unknown): OnlineFoodErrorCode | "failed" => {
  const code =
    body && typeof body === "object" && "error" in body
      ? (body as { error: unknown }).error
      : null;
  return typeof code === "string" && CODES.includes(code)
    ? (code as OnlineFoodErrorCode)
    : "failed";
};

/** A GET of the online API that never rejects: any failure is an answer. */
export const readOnline = async <T>(
  url: string,
  signal?: AbortSignal,
): Promise<OnlineRead<T>> => {
  try {
    const res = await fetch(url, { signal, credentials: "same-origin" });
    const body: unknown = await res.json().catch(() => null);
    return res.ok && body
      ? { ok: true, data: body as T }
      : { ok: false, error: errorOf(body) };
  } catch {
    return { ok: false, error: "failed" };
  }
};

/** An online food as the panel draws it: its servings as its portions. */
export const onlinePanelFood = (food: OnlineFoodDetail) => {
  const per100: CopyPer100 = { ...food.per100 };
  const portions = food.servings
    .filter((s) => s.grams > 0)
    .filter(
      (s, i, all) => all.findIndex((o) => sameWeight(o.grams, s.grams)) === i,
    )
    .sort((a, b) => a.grams - b.grams)
    .map((s) => ({ grams: s.grams, label: s.text }));
  return {
    name: food.brand ? `${food.name} (${food.brand})` : food.name,
    per100,
    servingG: food.servingG ?? food.servings[0]?.grams ?? 100 * GRAM_UNIT,
    portions,
    source: "FatSecret Platform API",
  };
};
