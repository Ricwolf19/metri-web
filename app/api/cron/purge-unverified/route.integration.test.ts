import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { UNVERIFIED_PURGE_LIMIT } from "@/lib/auth/unverified";
import { db } from "@/lib/db";
import {
  account,
  calculationLog,
  favorite,
  monthlyReport,
  quizAttempt,
  roadmap,
  session,
  subscription,
  syncRow,
  user,
  userProfile,
} from "@/lib/db/schema";

/**
 * The monthly purge of abandoned sign-ups, on PGlite with the committed
 * migrations applied, so the condition and the cascades run against the real
 * schema. Each kept case differs from the one true candidate in one criterion.
 */

vi.mock("@/lib/db", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const schema = await import("@/lib/db/schema");
  const db = drizzle(new PGlite(), { schema });
  await migrate(db, { migrationsFolder: "drizzle/migrations" });
  return { db };
});

const log = vi.hoisted(() => ({ info: vi.fn(), error: vi.fn() }));
vi.mock("@/lib/log/logger", () => ({ event: log }));
// The bucket: which accounts' photos the purge asked to remove.
const storage = vi.hoisted(() => ({
  removeAvatars: vi.fn<(ids: readonly string[]) => Promise<{ failed: number }>>(
    async () => ({ failed: 0 }),
  ),
}));
vi.mock("@/lib/storage/avatar", () => storage);
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

const { GET } = await import("./route");

const SECRET = "cron-secret";
const DAY = 86_400_000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

const cron = (token = SECRET) =>
  GET(
    new Request("https://metri.test/api/cron/purge-unverified", {
      headers: { authorization: `Bearer ${token}` },
    }),
  );

/** An email sign-up: a user and its password account. By default the one
 * true candidate: unconfirmed, a plain user, 8 days old, never used. */
const signUp = async (
  id: string,
  {
    verified = false,
    role = "user",
    createdAt = daysAgo(8),
  }: { verified?: boolean; role?: string; createdAt?: Date } = {},
) => {
  await db.insert(user).values({
    id,
    name: id,
    email: `${id}@example.com`,
    emailVerified: verified,
    role,
    createdAt,
    updatedAt: createdAt,
  });
  await db.insert(account).values({
    id: `${id}-credential`,
    accountId: id,
    providerId: "credential",
    userId: id,
    password: "hash",
  });
};

const remaining = async () =>
  (await db.select({ id: user.id }).from(user)).map((u) => u.id).sort();

beforeEach(async () => {
  vi.stubEnv("CRON_SECRET", SECRET);
  log.info.mockReset();
  log.error.mockReset();
  storage.removeAvatars.mockReset();
  storage.removeAvatars.mockResolvedValue({ failed: 0 });
  await db.delete(user);
});

describe("purge-unverified", () => {
  it("refuses a request without the cron secret", async () => {
    await signUp("bot");
    const res = await cron("wrong");
    expect(res.status).toBe(401);
    expect(await remaining()).toEqual(["bot"]);
  });

  it("deletes the abandoned sign-up and its password, and logs the count", async () => {
    await signUp("bot");
    const res = await cron();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, purged: 1 });
    expect(await remaining()).toEqual([]);
    expect(
      await db.select().from(account).where(eq(account.userId, "bot")),
    ).toEqual([]);
    expect(log.info).toHaveBeenCalledWith("cron.purge-unverified", {
      purged: 1,
      limit: UNVERIFIED_PURGE_LIMIT,
    });
  });

  it("removes the purged accounts' photos once they are gone", async () => {
    await signUp("bot");
    await signUp("kept", { verified: true });
    storage.removeAvatars.mockImplementationOnce(async (ids) => {
      // By now the rows are deleted.
      expect(await remaining()).toEqual(["kept"]);
      expect(ids).toEqual(["bot"]);
      return { failed: 0 };
    });
    expect(await (await cron()).json()).toEqual({ ok: true, purged: 1 });
    expect(storage.removeAvatars).toHaveBeenCalledTimes(1);
  });

  it("purges all the same when the bucket fails", async () => {
    await signUp("bot");
    storage.removeAvatars.mockResolvedValueOnce({ failed: 1 });
    const res = await cron();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, purged: 1 });
    expect(await remaining()).toEqual([]);
  });

  it("removes no photo when the delete fails", async () => {
    await signUp("bot");
    const spy = vi.spyOn(db, "delete").mockImplementationOnce(() => {
      throw new Error("connection reset");
    });
    expect((await cron()).status).toBe(500);
    expect(storage.removeAvatars).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  /** Each case is the candidate with one thing different, which keeps it. */
  const KEPT: Array<[string, (id: string) => Promise<unknown>]> = [
    ["a confirmed address", (id) => signUp(id, { verified: true })],
    ["an admin", (id) => signUp(id, { role: "admin" })],
    ["6 days old", (id) => signUp(id, { createdAt: daysAgo(6) })],
    [
      "a Google link",
      async (id) => {
        await signUp(id);
        await db.insert(account).values({
          id: `${id}-google`,
          accountId: "google-sub",
          providerId: "google",
          userId: id,
        });
      },
    ],
    [
      "a session",
      async (id) => {
        await signUp(id);
        await db.insert(session).values({
          id: `${id}-session`,
          token: `${id}-token`,
          userId: id,
          expiresAt: daysAgo(-1),
        });
      },
    ],
    [
      "a saved calculation",
      async (id) => {
        await signUp(id);
        await db.insert(calculationLog).values({
          id: `${id}-calc`,
          userId: id,
          calculatorType: "bmi",
          inputs: {},
          results: {},
        });
      },
    ],
    [
      "a quiz attempt",
      async (id) => {
        await signUp(id);
        await db
          .insert(quizAttempt)
          .values({ id: `${id}-quiz`, userId: id, scores: {}, asked: 4 });
      },
    ],
    [
      "a roadmap",
      async (id) => {
        await signUp(id);
        await db.insert(roadmap).values({
          userId: id,
          answers: {},
          startedAt: daysAgo(8),
          done: {},
          history: [],
        });
      },
    ],
    [
      "a favorite",
      async (id) => {
        await signUp(id);
        await db.insert(favorite).values({
          id: `${id}-fav`,
          userId: id,
          itemType: "calculator",
          itemId: "bmi",
        });
      },
    ],
    [
      "a synced row",
      async (id) => {
        await signUp(id);
        await db.insert(syncRow).values({
          userId: id,
          tableName: "set_logs",
          rowId: "r1",
          updatedAt: daysAgo(8),
        });
      },
    ],
    [
      "a profile",
      async (id) => {
        await signUp(id);
        await db.insert(userProfile).values({ id });
      },
    ],
    [
      "a subscription",
      async (id) => {
        await signUp(id);
        await db.insert(subscription).values({ id: `${id}-sub`, userId: id });
      },
    ],
    [
      "a monthly report",
      async (id) => {
        await signUp(id);
        await db
          .insert(monthlyReport)
          .values({ userId: id, period: "2026-10", kind: "tips" });
      },
    ],
  ];

  it.each(KEPT)("keeps an account with %s", async (_label, make) => {
    await make("kept");
    await signUp("bot");
    const res = await cron();
    expect(await res.json()).toEqual({ ok: true, purged: 1 });
    expect(await remaining()).toEqual(["kept"]);
  });

  it(`deletes at most ${UNVERIFIED_PURGE_LIMIT} a run, oldest first`, async () => {
    const extra = 3;
    for (let i = 0; i < UNVERIFIED_PURGE_LIMIT + extra; i++) {
      // bot-000 is the oldest.
      await signUp(`bot-${String(i).padStart(3, "0")}`, {
        createdAt: daysAgo(30 - i / 1000),
      });
    }
    const first = await cron();
    expect(await first.json()).toEqual({
      ok: true,
      purged: UNVERIFIED_PURGE_LIMIT,
    });
    expect(await remaining()).toEqual(
      Array.from(
        { length: extra },
        (_, i) => `bot-${UNVERIFIED_PURGE_LIMIT + i}`,
      ),
    );
    const next = await cron();
    expect(await next.json()).toEqual({ ok: true, purged: extra });
  });

  it("answers 500 and logs when the delete fails", async () => {
    const spy = vi.spyOn(db, "delete").mockImplementationOnce(() => {
      throw new Error("connection reset");
    });
    const res = await cron();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "purge_failed" });
    expect(log.error).toHaveBeenCalledWith(
      "cron.purge-unverified-failed",
      expect.objectContaining({ error: expect.any(Error) }),
    );
    spy.mockRestore();
  });
});
