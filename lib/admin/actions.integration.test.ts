import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";

import { deleteUser } from "./actions";

/**
 * The admin's hard delete takes the account's uploaded photo from the bucket
 * too, once the row is gone, and a bucket failure never blocks it. Real SQL
 * on PGlite; the admin check, Next's cache, the sync plan cache and the bucket
 * (`lib/storage/avatar`) are stubbed.
 */

const { storage } = vi.hoisted(() => ({
  storage: {
    removeAvatar: vi.fn<(userId: string) => Promise<boolean>>(async () => true),
  },
}));

vi.mock("@/lib/storage/avatar", () => storage);
vi.mock("@/lib/admin/actor", () => ({
  requireAdminActor: async () => ({ ok: true, adminId: "admin" }),
}));
vi.mock("@/lib/sync/guard", () => ({ invalidatePlanCache: () => undefined }));
vi.mock("@/lib/log/logger", () => ({
  event: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));
vi.mock("next/cache", () => ({
  revalidatePath: () => undefined,
  updateTag: () => undefined,
}));

vi.mock("@/lib/db", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = new PGlite();
  await client.exec(`
    create table "user" (
      "id" text primary key,
      "email" text not null unique,
      "role" text default 'user' not null
    );
  `);
  return { db: drizzle(client) };
});

const exists = async (id: string) =>
  (await db.select({ id: user.id }).from(user).where(eq(user.id, id))).length >
  0;

beforeEach(async () => {
  storage.removeAvatar.mockReset();
  storage.removeAvatar.mockResolvedValue(true);
  await db.delete(user);
  await db.execute(
    sql`insert into "user" ("id", "email", "role") values ('u1', 'u1@example.com', 'user'), ('a2', 'a2@example.com', 'admin')`,
  );
});

describe("deleteUser", () => {
  it("removes the account's photo once its row is gone", async () => {
    storage.removeAvatar.mockImplementationOnce(async (userId) => {
      expect(userId).toBe("u1");
      expect(await exists("u1")).toBe(false);
      return true;
    });
    expect(await deleteUser("u1", "U1@example.com")).toEqual({ ok: true });
    expect(storage.removeAvatar).toHaveBeenCalledTimes(1);
  });

  it("deletes the account even when the bucket fails", async () => {
    storage.removeAvatar.mockResolvedValueOnce(false);
    expect(await deleteUser("u1", "u1@example.com")).toEqual({ ok: true });
    expect(await exists("u1")).toBe(false);
  });

  it("removes no photo when the delete is refused", async () => {
    expect(await deleteUser("u1", "someone@else.com")).toEqual({
      ok: false,
      reason: "email_mismatch",
    });
    expect(await deleteUser("a2", "a2@example.com")).toEqual({
      ok: false,
      reason: "admin_protected",
    });
    expect(storage.removeAvatar).not.toHaveBeenCalled();
    expect(await exists("u1")).toBe(true);
  });

  it("removes no photo when the delete fails", async () => {
    const spy = vi.spyOn(db, "delete").mockImplementationOnce(() => {
      throw new Error("connection reset");
    });
    expect(await deleteUser("u1", "u1@example.com")).toEqual({
      ok: false,
      reason: "failed",
    });
    expect(storage.removeAvatar).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});
