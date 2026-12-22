import "server-only";

import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";
import { createRateLimitStore } from "@/lib/auth/rate-limit";
import { event } from "@/lib/log/logger";

import { FatSecretError } from "./fatsecret";

/**
 * Who may use `GET /api/foods/*`: an account holder, signed in (the app sends
 * the same session cookie its profile and sync calls do), within this
 * account's hourly allowance. The account id is used for the count and for
 * nothing else: it is never logged, and never beside a query.
 */

/** Searches and food reads together, per account per hour. Hardcoded like the
 * auth limits (`RATE_LIMITS` in `lib/auth/server.ts`): edit and redeploy. The
 * app waits for a pause in the typing and asks once per query, so a meal's
 * searching is a few dozen requests. */
export const FOOD_SEARCH_LIMIT = { window: 60 * 60, max: 200 } as const;

const RATE_PATH = "/foods";

/** The `rate_limit` table is shared with the auth limits; a day outlives every
 * window there (as the photo uploads' store does), so this store's prune never
 * cuts one short. */
const counts = createRateLimitStore({
  shared: [RATE_PATH],
  retainSeconds: 24 * 60 * 60,
});

/** Never stored by a browser or a CDN: an answer is one account's request. */
export const PRIVATE = { "Cache-Control": "private, no-store" } as const;

const refuse = (status: number, error: string, headers?: HeadersInit) =>
  NextResponse.json(
    { error },
    { status, headers: { ...PRIVATE, ...(headers ?? {}) } },
  );

/** Null to go on, or the refusal to send: 401 without a session, 429 past the allowance. */
export const refuseFoodAccess = async (): Promise<NextResponse | null> => {
  const session = await getSession();
  if (!session?.user) return refuse(401, "unauthorized");
  const verdict = (await counts.consume?.(
    `${session.user.id}|${RATE_PATH}`,
    FOOD_SEARCH_LIMIT,
  )) ?? { allowed: true, retryAfter: null };
  if (verdict.allowed) return null;
  return refuse(429, "rate_limited", {
    "Retry-After": String(verdict.retryAfter ?? FOOD_SEARCH_LIMIT.window),
  });
};

/** Food search is off until both FatSecret keys are set. */
export const foodSearchOff = () => refuse(503, "food_search_off");

/**
 * A FatSecret failure, logged with its status and code only (never the query
 * or the account) and answered 502: the app shows its section as unavailable
 * and reports nothing. Code 21 is an address missing from the key's allow-list.
 */
export const upstreamFailed = (error: unknown) => {
  event.error("foods.fatsecret-failed", {
    status: error instanceof FatSecretError ? error.status : null,
    code: error instanceof FatSecretError ? error.code : null,
    error: error instanceof FatSecretError ? undefined : error,
  });
  return refuse(502, "upstream");
};

export const badRequest = () => refuse(400, "bad_request");
