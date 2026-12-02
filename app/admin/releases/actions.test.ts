import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AdminActor } from "@/lib/admin/actor";

import { resumeReleaseEmail } from "./actions";

/**
 * "Resume email" from the admin release board: only an admin gets through,
 * only a release tag reaches `notifyRelease` (the webhook's own step, which
 * has its integration suite in `lib/releases`), and the action never rejects.
 * The actor, `notifyRelease` and the router refresh are stubbed.
 */

const { actor, notifyRelease, refresh } = vi.hoisted(() => ({
  actor: { current: null as unknown as AdminActor },
  notifyRelease: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("@/lib/admin/actor", () => ({
  requireAdminActor: async () => actor.current,
}));
vi.mock("@/lib/releases/notify", () => ({ notifyRelease }));
vi.mock("next/cache", () => ({ refresh }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

const TAG = "metri-v1.25.0";

beforeEach(() => {
  actor.current = { ok: true, adminId: "admin-1" };
  notifyRelease.mockReset();
  notifyRelease.mockResolvedValue({
    ok: true,
    email: { id: "sent", emailed: 2 },
  });
  refresh.mockClear();
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});

describe("resumeReleaseEmail — guard", () => {
  it.each(["unauthenticated", "forbidden"] as const)(
    "refuses a %s caller before reading the tag",
    async (reason) => {
      actor.current = { ok: false, reason };
      expect(await resumeReleaseEmail(TAG)).toEqual({ ok: false, reason });
      expect(notifyRelease).not.toHaveBeenCalled();
      expect(refresh).not.toHaveBeenCalled();
    },
  );

  it.each([
    42,
    null,
    undefined,
    { tag: TAG },
    "",
    "apk-beta",
    "v1.25.0",
    "metri-v1.25",
    "metri-v1.2/../x",
    `${TAG}\n`,
    `${TAG}/assets`,
  ])("refuses %j as a tag", async (tag) => {
    expect(await resumeReleaseEmail(tag)).toEqual({
      ok: false,
      reason: "bad_tag",
    });
    expect(notifyRelease).not.toHaveBeenCalled();
  });
});

describe("resumeReleaseEmail — run", () => {
  it("runs the webhook's step for exactly that tag and refreshes the board", async () => {
    expect(await resumeReleaseEmail(TAG)).toEqual({
      ok: true,
      email: { id: "sent", emailed: 2 },
    });
    expect(notifyRelease).toHaveBeenCalledTimes(1);
    expect(notifyRelease).toHaveBeenCalledWith(TAG);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("accepts a pre-release tag shape and leaves the refusal to notifyRelease", async () => {
    notifyRelease.mockResolvedValueOnce({ ok: false, reason: "not_found" });
    expect(await resumeReleaseEmail("metri-v1.26.0-beta.1")).toEqual({
      ok: false,
      reason: "not_found",
    });
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("answers failed instead of rejecting when the step throws", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => undefined);
    notifyRelease.mockRejectedValueOnce(new Error("db down"));
    expect(await resumeReleaseEmail(TAG)).toEqual({
      ok: false,
      reason: "failed",
    });
    expect(refresh).toHaveBeenCalledTimes(1);
  });
});
