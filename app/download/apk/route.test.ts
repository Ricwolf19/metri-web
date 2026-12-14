import { beforeEach, describe, expect, it, vi } from "vitest";

import { mobileAppReleases } from "@/lib/site";

/**
 * The APK is handed to GitHub, never streamed: every streamed download was
 * the whole file in Vercel's Fast Origin Transfer, which paused the account
 * on 2026-12-14.
 */

const mock = vi.hoisted(() => ({
  release: null as { apkUrl: string } | null,
}));

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => {}),
}));
vi.mock("@/lib/releases/store", () => ({
  getLatestRelease: vi.fn(async () => mock.release),
}));

const { GET, HEAD } = await import("./route");

const APK =
  "https://github.com/Ricwolf19/metri-mobile/releases/download/metri-v1.31.0/metri-1.31.0.apk";

describe("/download/apk", () => {
  beforeEach(() => {
    mock.release = { apkUrl: APK };
  });

  it("redirects to the newest release's APK, with no body of its own", async () => {
    const res = await GET();
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(APK);
    expect(res.body).toBeNull();
  });

  it("answers a HEAD the same way", async () => {
    const res = await HEAD();
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(APK);
  });

  it("falls back to the releases list when no release is known", async () => {
    mock.release = null;
    const res = await GET();
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(mobileAppReleases);
  });
});
