import {
  ES_LABELS,
  MB,
  resolveKey,
  resolveReplaceMode,
  validateForScope,
} from "uploaderkit";
import { describe, expect, it } from "vitest";

import {
  AVATAR_SCOPE,
  AVATAR_UPLOAD_MAX_BYTES,
  AVATAR_UPLOAD_MAX_LABEL,
  avatarKey,
  STORAGE_SCOPES,
} from "./scopes";

/**
 * The avatar scope as both sides read it: the uploader validates a picked
 * photo against it before shrinking it, and the route validates the upload
 * again. Same function, same answers.
 */

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff, 0xe0];
// RIFF, a size, WEBP.
const WEBP = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
const GIF = [0x47, 0x49, 0x46, 0x38, 0x39, 0x61];

/** A file of `size` bytes that starts with `head`. */
const file = (name: string, head: number[], size = 1024) => {
  const bytes = new Uint8Array(size);
  bytes.set(head);
  return new File([bytes], name, { type: "image/png" });
};

const check = (f: File) => validateForScope(STORAGE_SCOPES, AVATAR_SCOPE, f);

describe("the avatar scope", () => {
  it("is the only scope", () => {
    expect(STORAGE_SCOPES.names).toEqual([AVATAR_SCOPE]);
  });

  it("stores every upload of an account at one key, whatever the file's name", () => {
    expect(
      resolveKey(STORAGE_SCOPES, AVATAR_SCOPE, "u1", file("a.png", PNG)),
    ).toBe("avatars/u1/avatar");
    expect(
      resolveKey(
        STORAGE_SCOPES,
        AVATAR_SCOPE,
        "u1",
        file("IMG_0001.JPG", JPEG),
      ),
    ).toBe(avatarKey("u1"));
  });

  it("overwrites that key and sweeps nothing else", () => {
    expect(resolveReplaceMode(STORAGE_SCOPES.get(AVATAR_SCOPE))).toBe("key");
  });

  it("is public, an image, and shrinks to 512 px before it leaves the device", () => {
    const scope = STORAGE_SCOPES.get(AVATAR_SCOPE);
    expect(scope.visibility).toBe("public");
    expect(scope.category).toBe("image");
    expect(scope.compress).toEqual({
      maxWidth: 512,
      maxHeight: 512,
      quality: 0.85,
    });
    expect(STORAGE_SCOPES.accept(AVATAR_SCOPE)).toBe(".png,.jpg,.jpeg,.webp");
  });

  it("takes a PNG, a JPEG and a WebP whose bytes say so", async () => {
    for (const f of [
      file("me.png", PNG),
      file("me.jpg", JPEG),
      file("me.JPEG", JPEG),
      file("me.webp", WEBP),
    ]) {
      expect(await check(f)).toEqual({ valid: true });
    }
  });

  it("refuses other formats, even images", async () => {
    for (const f of [
      file("me.gif", GIF),
      file("me.svg", [0x3c, 0x73, 0x76, 0x67]),
      file("me.heic", [0, 0, 0, 0x18]),
      file("me", PNG),
    ]) {
      expect(await check(f)).toMatchObject({
        valid: false,
        code: "extension-not-allowed",
      });
    }
  });

  it("refuses a file whose bytes aren't what its name says", async () => {
    expect(
      await check(file("page.png", [0x3c, 0x68, 0x74, 0x6d])),
    ).toMatchObject({ valid: false, code: "magic-number-mismatch" });
    expect(await check(file("me.jpg", PNG))).toMatchObject({
      valid: false,
      code: "magic-number-mismatch",
    });
  });

  it("takes a phone photo before it is shrunk, up to 10 MB", async () => {
    expect(await check(file("photo.jpg", JPEG, 9 * MB))).toEqual({
      valid: true,
    });
    expect(await check(file("photo.jpg", JPEG, 11 * MB))).toMatchObject({
      valid: false,
      code: "too-large",
    });
    expect(await check(new File([], "empty.png"))).toMatchObject({
      valid: false,
      code: "empty-file",
    });
  });

  it("words its refusals in Spanish with the kit's Spanish labels", async () => {
    const result = await validateForScope(
      STORAGE_SCOPES,
      AVATAR_SCOPE,
      file("me.gif", GIF),
      ES_LABELS,
    );
    expect(result).toMatchObject({
      valid: false,
      message: "Formato no permitido. Se aceptan: png, jpg, jpeg, webp",
    });
  });

  it("caps one request under Vercel's 4.5 MB body limit", () => {
    expect(AVATAR_UPLOAD_MAX_BYTES).toBeLessThan(4.5 * 1000 * 1000);
    expect(AVATAR_UPLOAD_MAX_LABEL).toBe("4 MB");
  });
});
