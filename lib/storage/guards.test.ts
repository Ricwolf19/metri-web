import { describe, expect, it } from "vitest";

import { canUploadAvatar, sniffImageType } from "./guards";

describe("canUploadAvatar (the upload route's authorize)", () => {
  const own = { scope: "user-avatar", entityId: "u1" };

  it("lets a person upload their own avatar", () => {
    expect(canUploadAvatar("u1", own)).toBe(true);
  });

  it("refuses someone else's id", () => {
    expect(canUploadAvatar("u1", { ...own, entityId: "u2" })).toBe(false);
    expect(canUploadAvatar("u1", { ...own, entityId: "u1/../u2" })).toBe(false);
  });

  it("refuses without a session", () => {
    expect(canUploadAvatar(null, own)).toBe(false);
    expect(canUploadAvatar(undefined, own)).toBe(false);
    expect(canUploadAvatar("", { ...own, entityId: "" })).toBe(false);
  });

  it("refuses any other scope", () => {
    expect(canUploadAvatar("u1", { ...own, scope: "documents" })).toBe(false);
    expect(canUploadAvatar("u1", { ...own, scope: "USER-AVATAR" })).toBe(false);
  });
});

describe("sniffImageType", () => {
  const bytes = (...head: number[]) => {
    const out = new Uint8Array(16);
    out.set(head);
    return out;
  };

  it("names a PNG, a JPEG and a WebP by their bytes", () => {
    expect(
      sniffImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)),
    ).toBe("image/png");
    expect(sniffImageType(bytes(0xff, 0xd8, 0xff, 0xe1))).toBe("image/jpeg");
    expect(
      sniffImageType(
        bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50),
      ),
    ).toBe("image/webp");
  });

  it("names nothing else, a RIFF that isn't a WebP included", () => {
    // RIFF....WAVE
    expect(
      sniffImageType(
        bytes(0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x41, 0x56, 0x45),
      ),
    ).toBeNull();
    expect(
      sniffImageType(new TextEncoder().encode("<html><script>")),
    ).toBeNull();
    expect(sniffImageType(new Uint8Array())).toBeNull();
  });
});
