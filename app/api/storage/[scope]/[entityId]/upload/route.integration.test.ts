import { createHash } from "node:crypto";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "@/lib/db";
import { rateLimit, user } from "@/lib/db/schema";
import { AVATAR_UPLOAD_LIMIT } from "@/lib/storage/upload";

import { POST } from "./route";

/**
 * A profile photo upload as the settings uploader sends it: multipart to
 * `/api/storage/user-avatar/<id>/upload`. Real SQL on PGlite (the account and
 * the shared `rate_limit` table), the session stubbed, and the S3 client's
 * `send` stubbed in place of Backblaze B2. The account's photo is written by
 * the server, and only once the bucket has stored it.
 */

const BASE = "https://f004.backblazeb2.com/file/metri-test";

const { session, storage, log } = vi.hoisted(() => ({
  session: {
    current: { user: { id: "u1" } } as { user: { id: string } } | null,
  },
  storage: { on: true },
  log: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => session.current,
}));
vi.mock("@/lib/log/logger", () => ({ event: log }));
vi.mock("@/lib/storage/config", () => ({
  get B2_CONFIG() {
    return storage.on
      ? {
          keyId: "key-id",
          applicationKey: "app-key",
          bucket: "metri-test",
          endpoint: "https://s3.us-west-004.backblazeb2.com",
          region: "us-west-004",
          publicUrl: "https://f004.backblazeb2.com/file/metri-test",
        }
      : null;
  },
}));

vi.mock("@/lib/db", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const client = new PGlite();
  await client.exec(`
    create table "user" (
      "id" text primary key,
      "email" text not null unique,
      "image" text,
      "updated_at" timestamp default now() not null
    );
    create table "rate_limit" (
      "id" text primary key,
      "key" text not null unique,
      "count" integer not null,
      "last_request" bigint not null
    );
  `);
  return { db: drizzle(client) };
});

const send = vi.spyOn(S3Client.prototype, "send");

/** A real 1×1 PNG. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);
const PNG_URL = `${BASE}/avatars/u1/avatar?v=${createHash("sha256")
  .update(PNG)
  .digest("hex")
  .slice(0, 16)}`;

const upload = ({
  scope = "user-avatar",
  entityId = "u1",
  file = new File([PNG], "me.png", { type: "image/png" }),
  headers = {},
}: {
  scope?: string;
  entityId?: string;
  file?: File;
  headers?: Record<string, string>;
} = {}) => {
  const form = new FormData();
  form.append("file", file);
  return POST(
    new Request(`https://metri.test/api/storage/${scope}/${entityId}/upload`, {
      method: "POST",
      body: form,
      headers,
    }),
    { params: Promise.resolve({ scope, entityId }) },
  );
};

const storedImage = async () =>
  (await db.select({ v: user.image }).from(user).where(eq(user.id, "u1")))[0]
    ?.v;

const puts = () =>
  send.mock.calls
    .map(([command]) => command)
    .filter((command) => command instanceof PutObjectCommand)
    .map((command) => (command as PutObjectCommand).input);

beforeEach(async () => {
  session.current = { user: { id: "u1" } };
  storage.on = true;
  send.mockReset();
  send.mockResolvedValue({} as never);
  log.info.mockReset();
  log.warn.mockReset();
  log.error.mockReset();
  await db.delete(rateLimit);
  await db.delete(user);
  await db.execute(
    sql`insert into "user" ("id", "email") values ('u1', 'u1@example.com'), ('u2', 'u2@example.com')`,
  );
});

describe("POST /api/storage/user-avatar/[id]/upload", () => {
  it("stores the photo at the account's key and makes it the profile picture", async () => {
    const res = await upload();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      key: "avatars/u1/avatar",
      url: PNG_URL,
      scope: "user-avatar",
      entityId: "u1",
    });
    expect(puts()).toEqual([
      expect.objectContaining({
        Bucket: "metri-test",
        Key: "avatars/u1/avatar",
        ContentType: "image/png",
        Metadata: {
          sha256: createHash("sha256").update(PNG).digest("hex"),
        },
      }),
    ]);
    expect(await storedImage()).toBe(PNG_URL);
    expect(log.info).toHaveBeenCalledWith("storage.avatar.uploaded", {
      userId: "u1",
      bytes: PNG.length,
    });
  });

  it("stores the type the bytes say, not the one the browser claimed", async () => {
    const res = await upload({
      file: new File([PNG], "me.png", { type: "text/html" }),
    });
    expect(res.status).toBe(200);
    expect(puts()[0]).toMatchObject({ ContentType: "image/png" });
  });

  it("leaves the profile picture alone when the bucket fails", async () => {
    await db
      .update(user)
      .set({ image: "https://avatars.githubusercontent.com/u/1" });
    send.mockRejectedValueOnce(new Error("503 Service Unavailable"));
    const res = await upload();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      message: "The file could not be processed",
    });
    expect(await storedImage()).toBe(
      "https://avatars.githubusercontent.com/u/1",
    );
    expect(log.error).toHaveBeenCalledWith(
      "storage.avatar.failed",
      expect.objectContaining({ userId: "u1", status: 500 }),
    );
  });

  it("refuses another account's id, and stores nothing", async () => {
    const res = await upload({ entityId: "u2" });
    expect(res.status).toBe(401);
    expect(send).not.toHaveBeenCalled();
    const [u2] = await db
      .select({ v: user.image })
      .from(user)
      .where(eq(user.id, "u2"));
    expect(u2?.v).toBeNull();
  });

  it("refuses without a session", async () => {
    session.current = null;
    const res = await upload();
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({
      message: "Your session ended. Sign in again to upload a photo.",
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("refuses any other scope", async () => {
    const res = await upload({ scope: "documents" });
    expect(res.status).toBe(401);
    expect(send).not.toHaveBeenCalled();
  });

  it("validates the file again: a format the scope doesn't take never reaches the bucket", async () => {
    const gif = new File(
      [Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 1, 0, 1, 0])],
      "me.gif",
      { type: "image/gif" },
    );
    const res = await upload({ file: gif });
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      message: "Format not allowed. Accepted: png, jpg, jpeg, webp",
    });
    expect(send).not.toHaveBeenCalled();
    expect(await storedImage()).toBeNull();
  });

  it("refuses HTML named like a photo", async () => {
    const page = new File(["<html><script>alert(1)</script>"], "me.png", {
      type: "image/png",
    });
    const res = await upload({ file: page });
    expect(res.status).toBe(422);
    expect(send).not.toHaveBeenCalled();
  });

  it("answers in Spanish for the Spanish page", async () => {
    session.current = null;
    const res = await upload({ headers: { "x-metri-locale": "es" } });
    expect(await res.json()).toEqual({
      message:
        "Tu sesión terminó. Vuelve a iniciar sesión para subir una foto.",
    });
    session.current = { user: { id: "u1" } };
    const gif = new File([Uint8Array.from([0x47, 0x49, 0x46, 0x38])], "a.gif");
    const refused = await upload({
      file: gif,
      headers: { "x-metri-locale": "es" },
    });
    expect(await refused.json()).toEqual({
      message: "Formato no permitido. Se aceptan: png, jpg, jpeg, webp",
    });
  });

  it("refuses a body over the cap before reading it", async () => {
    const res = await upload({
      headers: { "content-length": String(5 * 1024 * 1024) },
    });
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({
      message:
        "This photo is still over 4 MB after shrinking it. Try a smaller one.",
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("refuses a photo over the cap sent without a length", async () => {
    // A real PNG signature, padded past the cap: the scope's own 10 MB limit
    // (the picked file's, before shrinking) would let it through.
    const heavy = new Uint8Array(4 * 1024 * 1024 + 1);
    heavy.set(PNG.subarray(0, 8));
    const res = await upload({
      file: new File([heavy], "me.png", { type: "image/png" }),
    });
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({
      message:
        "This photo is still over 4 MB after shrinking it. Try a smaller one.",
    });
    expect(send).not.toHaveBeenCalled();
    expect(await storedImage()).toBeNull();
  });

  it(`allows ${AVATAR_UPLOAD_LIMIT.max} uploads an hour per account, then refuses`, async () => {
    for (let i = 0; i < AVATAR_UPLOAD_LIMIT.max; i++) {
      expect((await upload()).status).toBe(200);
    }
    const refused = await upload();
    expect(refused.status).toBe(429);
    expect(await refused.json()).toEqual({
      message: "That's a lot of uploads. Try again in 60 min.",
    });
    expect(puts()).toHaveLength(AVATAR_UPLOAD_LIMIT.max);
    expect(log.warn).toHaveBeenCalledWith("storage.avatar.failed", {
      userId: "u1",
      status: 429,
    });

    // Another account keeps its own allowance.
    session.current = { user: { id: "u2" } };
    expect((await upload({ entityId: "u2" })).status).toBe(200);
  });

  it("answers 503 while uploads are off", async () => {
    storage.on = false;
    const res = await upload();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      message: "Photo uploads are off right now.",
    });
    expect(send).not.toHaveBeenCalled();
  });
});
