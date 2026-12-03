import "server-only";

import type { BetterAuthRateLimitStorage } from "better-auth";
import { eq, lt, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { rateLimit } from "@/lib/db/schema";
import { event } from "@/lib/log/logger";

/** Better Auth's rate rule: at most `max` requests per `window` seconds. */
type RateRule = { window: number; max: number };
type Verdict = { allowed: boolean; retryAfter: number | null };
type Counter = { count: number; lastRequest: number };

/** Seconds until a blocked key's window frees up, never under one. */
const secondsLeft = (lastRequest: number, window: number, now: number) =>
  Math.max(1, Math.ceil((lastRequest + window * 1000 - now) / 1000));

/** A rate-limit key is `<ip>|<path>` (`createRateLimitKey` in
 * `@better-auth/core`); an IPv6 address has no `|`, so the path is what
 * follows the last one. */
const pathOf = (key: string) => key.slice(key.lastIndexOf("|") + 1);

/** Sweep expired counters once the map holds this many. */
const MEMORY_SWEEP_AT = 10_000;

/**
 * This instance's own counters, with Better Auth's rule: a key's window runs
 * from its last counted request; inside it, `max` requests are counted and the
 * rest refused; past it, the count starts over.
 */
const createMemoryCounters = () => {
  const counters = new Map<string, Counter & { expiresAt: number }>();
  const sweep = (now: number) => {
    if (counters.size < MEMORY_SWEEP_AT) return;
    for (const [key, counter] of counters) {
      if (now >= counter.expiresAt) counters.delete(key);
    }
  };
  const consume = (key: string, rule: RateRule): Verdict => {
    const now = Date.now();
    sweep(now);
    const found = counters.get(key);
    const live =
      found && now - found.lastRequest <= rule.window * 1000 ? found : null;
    if (live && live.count >= rule.max) {
      return {
        allowed: false,
        retryAfter: secondsLeft(live.lastRequest, rule.window, now),
      };
    }
    counters.set(key, {
      count: (live?.count ?? 0) + 1,
      lastRequest: now,
      expiresAt: now + rule.window * 1000,
    });
    return { allowed: true, retryAfter: null };
  };
  return { counters, consume };
};

/** When a refused key's window opened, for its wait. Null if the read fails:
 * the request is refused already, and a failed read must not turn that into
 * the memory fallback, which would let it through. */
const lastRequestOf = async (key: string): Promise<number | null> => {
  try {
    const [row] = await db
      .select({ lastRequest: rateLimit.lastRequest })
      .from(rateLimit)
      .where(eq(rateLimit.key, key));
    return row?.lastRequest ?? null;
  } catch (error) {
    event.warn("auth.rate-limit.read-failed", { path: pathOf(key), error });
    return null;
  }
};

/**
 * Count a request in the `rate_limit` table, the same rule in one statement:
 * insert the key, or count it if its window is still open and under `max`, or
 * start it over if the window has passed. A refused request matches no row, so
 * nothing comes back, and nothing changes. Atomic, so concurrent requests on
 * any instance can't both take the last slot.
 */
const consumeInTable = async (
  key: string,
  rule: RateRule,
  retainMs: number,
): Promise<Verdict> => {
  const now = Date.now();
  const expired = sql`${now}::bigint - ${rateLimit.lastRequest} > ${rule.window * 1000}::bigint`;
  const counted = await db
    .insert(rateLimit)
    .values({ id: crypto.randomUUID(), key, count: 1, lastRequest: now })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${expired} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: now,
      },
      setWhere: sql`${expired} or ${rateLimit.count} < ${rule.max}::integer`,
    })
    .returning({ count: rateLimit.count });

  if (counted[0]) {
    // A key's first request in a window: drop the keys every window is done
    // with. Better Auth's own database store prunes at its default window
    // (60 s here), which would wipe the hour-long sign-up counts.
    if (counted[0].count === 1) {
      await db
        .delete(rateLimit)
        .where(lt(rateLimit.lastRequest, now - retainMs))
        .catch((error: unknown) => {
          event.warn("auth.rate-limit.prune-failed", { error });
        });
    }
    return { allowed: true, retryAfter: null };
  }
  return {
    allowed: false,
    retryAfter: secondsLeft(
      (await lastRequestOf(key)) ?? now,
      rule.window,
      now,
    ),
  };
};

/**
 * Better Auth's rate-limit store (`rateLimit.customStorage`).
 *
 * The paths in `shared` count in the `rate_limit` table (Better Auth's
 * `rateLimit` model), so their caps hold across every serverless instance and
 * survive a cold start: sign-up, sign-in and the routes that send email. Every
 * other path keeps a per-instance count in memory, as before: the default rule
 * is a flood guard, and a table write on every `/get-session` would put the
 * database behind each page view.
 *
 * If the table can't be reached, the request is counted in memory instead and
 * the failure logged (`auth.rate-limit.store-failed`): the cap falls back to
 * per instance, and a database hiccup never turns a sign-in into a 500.
 *
 * Not Better Auth's `storage: "database"`, which in 1.6.18 throws a failed
 * query out of the request (a 500), and prunes rows older than the default
 * window, which would forget the hour-long counts.
 *
 * `retainSeconds` is the longest window of any rule: rows older than that are
 * pruned. Each call makes its own memory counters, as each instance has.
 */
export const createRateLimitStore = ({
  shared,
  retainSeconds,
}: {
  shared: readonly string[];
  retainSeconds: number;
}): BetterAuthRateLimitStorage => {
  const memory = createMemoryCounters();
  const isShared = (key: string) => shared.includes(pathOf(key));
  return {
    consume: async (key, rule) => {
      if (!isShared(key)) return memory.consume(key, rule);
      try {
        return await consumeInTable(key, rule, retainSeconds * 1000);
      } catch (error) {
        event.error("auth.rate-limit.store-failed", {
          path: pathOf(key),
          error,
        });
        return memory.consume(key, rule);
      }
    },
    // The non-atomic contract the type still requires: Better Auth 1.6 calls
    // `consume` whenever a store has it, so these only mirror the memory side.
    get: async (key) => {
      const counter = memory.counters.get(key);
      return counter
        ? { key, count: counter.count, lastRequest: counter.lastRequest }
        : null;
    },
    set: async (key, value) => {
      memory.counters.set(key, {
        count: value.count,
        lastRequest: value.lastRequest,
        expiresAt: value.lastRequest + retainSeconds * 1000,
      });
    },
  };
};
