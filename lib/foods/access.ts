import "server-only";

import { createHash } from "node:crypto";

import { NextResponse } from "next/server";

import { createRateLimitStore } from "@/lib/auth/rate-limit";
import { event } from "@/lib/log/logger";

import { fdcStatus } from "./fdc";

/**
 * Who may use `GET /api/foods/search` and `GET /api/foods/<fdcId>`: anyone,
 * no session (owner's call, 2026-12-21: the data is public domain), within an
 * hourly allowance per address that protects the FDC key's 1,000 requests an
 * hour. The CDN answers a repeated URL without reaching this code, so only what
 * reaches the function is counted. The address is counted hashed, never stored
 * as it came, and never beside the words searched.
 */

/** Requests per address per hour that reach the function, searches and foods together.
 * Hardcoded like the auth limits (`RATE_LIMITS` in `lib/auth/server.ts`): edit and redeploy.
 * The site and the app wait for a pause in the typing and ask once per query, so a meal's
 * searching is a few dozen. */
export const FOOD_SEARCH_LIMIT = { window: 60 * 60, max: 100 } as const;

const RATE_PATH = "/foods";

/** The `rate_limit` table is shared with the auth limits; a day outlives every window there
 * (as the photo uploads' store does), so this store's prune never cuts one short. */
const counts = createRateLimitStore({
  shared: [RATE_PATH],
  retainSeconds: 24 * 60 * 60,
});

/** A success, for a day at the CDN and a week stale while it revalidates: the same answer
 * for everyone, and the CDN serves repeats without calling FDC or this function. */
export const PUBLIC = {
  "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
} as const;

/** A refusal or a failure is never stored by a browser or the CDN. */
export const NO_STORE = { "Cache-Control": "no-store" } as const;

const refuse = (status: number, error: string, headers?: HeadersInit) =>
  NextResponse.json(
    { error },
    { status, headers: { ...NO_STORE, ...(headers ?? {}) } },
  );

/**
 * The caller's address as Vercel states it: `x-vercel-forwarded-for` and
 * `x-real-ip` are set by Vercel's edge (a client can't forge them there), and
 * `x-forwarded-for`'s first entry is the fallback. Null when none is there
 * (`next dev` behind nothing): those share one count.
 */
export const clientIp = (headers: Headers): string | null => {
  for (const name of [
    "x-vercel-forwarded-for",
    "x-real-ip",
    "x-forwarded-for",
  ]) {
    const first = headers.get(name)?.split(",")[0]?.trim();
    if (first) return first;
  }
  return null;
};

/** The address, hashed: the count's key never holds the address itself. */
const keyFor = (ip: string | null) =>
  `${createHash("sha256")
    .update(`foods:${ip ?? "unknown"}`)
    .digest("hex")
    .slice(0, 32)}|${RATE_PATH}`;

/** Null to go on, or the refusal to send: 429 with `Retry-After` past the allowance. */
export const refuseFoodAccess = async (
  req: Request,
): Promise<NextResponse | null> => {
  const verdict = (await counts.consume?.(
    keyFor(clientIp(req.headers)),
    FOOD_SEARCH_LIMIT,
  )) ?? { allowed: true, retryAfter: null };
  if (verdict.allowed) return null;
  event.info("foods.usda", { outcome: "rate_limited" });
  return refuse(429, "rate_limited", {
    "Retry-After": String(verdict.retryAfter ?? FOOD_SEARCH_LIMIT.window),
  });
};

/** Food search is off until `FDC_API_KEY` is set. */
export const foodSearchOff = () => refuse(503, "food_search_off");

export const badRequest = () => refuse(400, "bad_request");

export const notFound = () => refuse(404, "not_found");

/**
 * An FDC failure, logged with its outcome and FDC's status only (never the
 * words, the id or the address) and answered 502: the site and the app show
 * the section as unavailable and report nothing. 429 there is the key's
 * hourly allowance spent.
 */
export const upstreamFailed = (error: unknown) => {
  event.error("foods.usda-failed", {
    outcome: "upstream",
    status: fdcStatus(error),
    kind: error instanceof Error ? error.name : typeof error,
  });
  return refuse(502, "upstream");
};
