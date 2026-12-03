import { and, eq, sql } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { db } from "@/lib/db";
import { account, user } from "@/lib/db/schema";

import {
  disconnectProvider,
  removeUploadedPicture,
  setProfilePicture,
} from "./actions";

/**
 * The profile picture as the settings page drives it: the client names a
 * source, the server resolves the URL from the person's own linked accounts
 * and the bucket's object for their id, and a disconnect clears a photo whose
 * provider is gone. Real SQL on PGlite; the session, Better Auth's unlink,
 * Next's cache and the bucket (`lib/storage/avatar`) are stubbed.
 */

const UPLOAD_BASE = "https://f004.backblazeb2.com/file/metri-test";
const UPLOADED = `${UPLOAD_BASE}/avatars/u1/avatar?v=0123456789abcdef`;

const { session, unlinkAccount, bucket } = vi.hoisted(() => ({
  session: {
    current: { user: { id: "u1" } } as { user: { id: string } } | null,
  },
  unlinkAccount: vi.fn(),
  bucket: {
    /** The URL of the photo the bucket holds for u1, or null. */
    stored: null as string | null,
    removeAvatar: vi.fn<(userId: string) => Promise<boolean>>(async () => true),
  },
}));

vi.mock("@/lib/storage/avatar", () => ({
  avatarPublicBase: () => "https://f004.backblazeb2.com/file/metri-test",
  removeAvatar: bucket.removeAvatar,
  uploadedPicture: async (_userId: string, image: string | null) =>
    image?.startsWith("https://f004.backblazeb2.com/file/metri-test/")
      ? { url: image }
      : { url: bucket.stored },
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => session.current,
}));
vi.mock("@/lib/auth/server", () => ({ auth: { api: { unlinkAccount } } }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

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
    create table "account" (
      "id" text primary key,
      "account_id" text not null,
      "provider_id" text not null,
      "user_id" text not null references "user"("id") on delete cascade,
      "id_token" text
    );
  `);
  return { db: drizzle(client) };
});

const GOOGLE_PHOTO = "https://lh3.googleusercontent.com/a/ACg8ocKtest=s96-c";
const GITHUB_PHOTO = "https://avatars.githubusercontent.com/u/583231?v=4";

const googleIdToken = [
  "eyJhbGciOiJSUzI1NiJ9",
  Buffer.from(JSON.stringify({ sub: "g1", picture: GOOGLE_PHOTO })).toString(
    "base64url",
  ),
  "signature",
].join(".");

const link = (providerId: string, accountId: string, idToken?: string) =>
  db.execute(
    sql`insert into "account" ("id", "account_id", "provider_id", "user_id", "id_token")
        values (${`${providerId}-${accountId}`}, ${accountId}, ${providerId}, 'u1', ${idToken ?? null})`,
  );

const storedImage = async () =>
  (await db.select({ v: user.image }).from(user).where(eq(user.id, "u1")))[0]
    ?.v;

const setImage = (image: string | null) =>
  db.update(user).set({ image }).where(eq(user.id, "u1"));

beforeEach(async () => {
  session.current = { user: { id: "u1" } };
  bucket.stored = null;
  bucket.removeAvatar.mockReset();
  bucket.removeAvatar.mockResolvedValue(true);
  unlinkAccount.mockReset();
  // Better Auth's unlink, reduced to the row delete it performs.
  unlinkAccount.mockImplementation(
    async ({ body }: { body: { providerId: string } }) => {
      await db
        .delete(account)
        .where(
          and(
            eq(account.userId, "u1"),
            eq(account.providerId, body.providerId),
          ),
        );
      return { status: true };
    },
  );
  await db.delete(account);
  await db.delete(user);
  // Raw SQL: the tables here hold only the columns these actions touch.
  await db.execute(
    sql`insert into "user" ("id", "email") values ('u1', 'u1@example.com')`,
  );
});

describe("setProfilePicture", () => {
  it("writes the linked GitHub account's avatar, resolved on the server", async () => {
    await link("github", "583231");
    expect(await setProfilePicture("github")).toEqual({
      ok: true,
      data: { source: "github" },
    });
    expect(await storedImage()).toBe(GITHUB_PHOTO);
  });

  it("writes the Google photo from the stored id token", async () => {
    await link("google", "g1", googleIdToken);
    expect((await setProfilePicture("google")).ok).toBe(true);
    expect(await storedImage()).toBe(GOOGLE_PHOTO);
  });

  it("clears the photo for none", async () => {
    await link("github", "583231");
    await setImage(GITHUB_PHOTO);
    expect((await setProfilePicture("none")).ok).toBe(true);
    expect(await storedImage()).toBeNull();
  });

  it("refuses a provider the account hasn't linked", async () => {
    await link("google", "g1", googleIdToken);
    await setImage(GOOGLE_PHOTO);
    const res = await setProfilePicture("github");
    expect(res).toMatchObject({
      ok: false,
      error: { code: "validation", fieldErrors: { source: "unlinked" } },
    });
    expect(await storedImage()).toBe(GOOGLE_PHOTO);
  });

  it("never stores a URL sent by the client", async () => {
    await link("github", "583231");
    const res = await setProfilePicture("https://evil.example/me.png" as never);
    expect(res).toMatchObject({
      ok: false,
      error: { code: "validation", fieldErrors: { source: "invalid" } },
    });
    expect(await storedImage()).toBeNull();
  });

  it("needs a session", async () => {
    session.current = null;
    expect(await setProfilePicture("none")).toMatchObject({
      ok: false,
      error: { code: "unauthorized" },
    });
  });

  it("switches back to the uploaded photo the bucket kept", async () => {
    await link("github", "583231");
    await setImage(GITHUB_PHOTO);
    bucket.stored = UPLOADED;
    expect(await setProfilePicture("upload")).toEqual({
      ok: true,
      data: { source: "upload" },
    });
    expect(await storedImage()).toBe(UPLOADED);
  });

  it("refuses the upload before one is stored", async () => {
    await link("github", "583231");
    await setImage(GITHUB_PHOTO);
    expect(await setProfilePicture("upload")).toMatchObject({
      ok: false,
      error: { code: "validation", fieldErrors: { source: "missing" } },
    });
    expect(await storedImage()).toBe(GITHUB_PHOTO);
  });

  it("keeps the uploaded photo in the bucket when another source is picked", async () => {
    await link("github", "583231");
    await setImage(UPLOADED);
    expect((await setProfilePicture("github")).ok).toBe(true);
    expect(await storedImage()).toBe(GITHUB_PHOTO);
    expect(bucket.removeAvatar).not.toHaveBeenCalled();
  });
});

describe("removeUploadedPicture", () => {
  it("deletes the session's own photo and falls back to the initial", async () => {
    await setImage(UPLOADED);
    expect(await removeUploadedPicture()).toEqual({
      ok: true,
      data: { pictureCleared: true },
    });
    expect(bucket.removeAvatar).toHaveBeenCalledWith("u1");
    expect(await storedImage()).toBeNull();
  });

  it("keeps a linked provider's photo that is in use", async () => {
    await link("github", "583231");
    await setImage(GITHUB_PHOTO);
    expect(await removeUploadedPicture()).toEqual({
      ok: true,
      data: { pictureCleared: false },
    });
    expect(bucket.removeAvatar).toHaveBeenCalledWith("u1");
    expect(await storedImage()).toBe(GITHUB_PHOTO);
  });

  it("changes nothing when the bucket refuses", async () => {
    await setImage(UPLOADED);
    bucket.removeAvatar.mockResolvedValueOnce(false);
    expect(await removeUploadedPicture()).toMatchObject({
      ok: false,
      error: { code: "external_service" },
    });
    expect(await storedImage()).toBe(UPLOADED);
  });

  it("needs a session", async () => {
    session.current = null;
    expect(await removeUploadedPicture()).toMatchObject({
      ok: false,
      error: { code: "unauthorized" },
    });
    expect(bucket.removeAvatar).not.toHaveBeenCalled();
  });
});

describe("disconnectProvider", () => {
  it("clears the photo of the provider it disconnects", async () => {
    await link("github", "583231");
    await link("google", "g1", googleIdToken);
    await setImage(GITHUB_PHOTO);
    expect(await disconnectProvider("github")).toEqual({
      ok: true,
      data: { pictureCleared: true },
    });
    // The initial, not the other provider's photo.
    expect(await storedImage()).toBeNull();
  });

  it("keeps a photo from a provider still linked", async () => {
    await link("github", "583231");
    await link("google", "g1", googleIdToken);
    await setImage(GITHUB_PHOTO);
    expect(await disconnectProvider("google")).toEqual({
      ok: true,
      data: { pictureCleared: false },
    });
    expect(await storedImage()).toBe(GITHUB_PHOTO);
  });

  it("leaves the photo alone when Better Auth refuses the unlink", async () => {
    await link("github", "583231");
    await setImage(GITHUB_PHOTO);
    unlinkAccount.mockRejectedValueOnce(new Error("FAILED_TO_UNLINK_LAST"));
    // `safeAsync` logs the refusal as an unexpected error.
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await disconnectProvider("github")).ok).toBe(false);
    logged.mockRestore();
    expect(await storedImage()).toBe(GITHUB_PHOTO);
  });

  it("keeps an uploaded photo", async () => {
    await link("github", "583231");
    await link("google", "g1", googleIdToken);
    await setImage(UPLOADED);
    expect(await disconnectProvider("github")).toEqual({
      ok: true,
      data: { pictureCleared: false },
    });
    expect(await storedImage()).toBe(UPLOADED);
  });

  it("only disconnects a social provider", async () => {
    const res = await disconnectProvider("credential" as never);
    expect(res).toMatchObject({ ok: false, error: { code: "validation" } });
    expect(unlinkAccount).not.toHaveBeenCalled();
  });
});
