import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The sync bridges while paused for maintenance (owner's call, 2026-12-01): both
 * endpoints answer `503 sync_paused` before the session or the database, and the
 * code is the contract the app reads as a pause — never a 401/403 that would end
 * its session, never a 500 it would report. With the switch off they run as before.
 */

const mock = vi.hoisted(() => ({
  paused: true,
  access: vi.fn(),
  applyPush: vi.fn(),
  pullSince: vi.fn(),
}));

vi.mock("@/lib/sync/paused", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/sync/paused")>()),
  get SYNC_PAUSED() {
    return mock.paused;
  },
}));
vi.mock("@/lib/sync/guard", () => ({ requireSyncAccess: mock.access }));
vi.mock("@/lib/sync/store", () => ({
  applyPush: mock.applyPush,
  pullSince: mock.pullSince,
}));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/lib/log/logger", () => ({ event: { error: vi.fn() } }));

const { POST: push } = await import("./push/route");
const { POST: pull } = await import("./pull/route");

const post = (body: unknown) =>
  new Request("https://metri.test/api/sync", {
    method: "POST",
    body: JSON.stringify(body),
  });

const pushBody = { changes: [], deletions: [], deviceId: "device-1" };
const pullBody = { since: null, deviceId: "device-1" };

beforeEach(() => {
  vi.clearAllMocks();
  mock.paused = true;
  mock.access.mockResolvedValue({ ok: true, userId: "u1" });
  mock.pullSince.mockResolvedValue({ rows: [], cursor: null, hasMore: false });
});

describe("sync endpoints while paused", () => {
  it.each([
    ["push", () => push(post(pushBody))],
    ["pull", () => pull(post(pullBody))],
  ])(
    "%s answers 503 sync_paused before the session or the database",
    async (_name, call) => {
      const res = await call();
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: "sync_paused" });
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
      expect(mock.access).not.toHaveBeenCalled();
      expect(mock.applyPush).not.toHaveBeenCalled();
      expect(mock.pullSince).not.toHaveBeenCalled();
    },
  );

  it("answers the pause to a signed-out caller too, never a 401", async () => {
    mock.access.mockResolvedValue({
      ok: false,
      status: 401,
      error: "unauthorized",
    });
    expect((await pull(post(pullBody))).status).toBe(503);
  });
});

describe("sync endpoints with the switch off", () => {
  beforeEach(() => {
    mock.paused = false;
  });

  it("pushes and pulls as before", async () => {
    const pushed = await push(post(pushBody));
    expect(pushed.status).toBe(200);
    expect(await pushed.json()).toEqual({ ok: true, count: 0 });
    expect(mock.applyPush).toHaveBeenCalledWith("u1", [], [], "device-1");

    const pulled = await pull(post(pullBody));
    expect(pulled.status).toBe(200);
    expect(mock.pullSince).toHaveBeenCalledWith("u1", null, "device-1");
  });

  it("still refuses a caller without the entitlement", async () => {
    mock.access.mockResolvedValue({
      ok: false,
      status: 403,
      error: "forbidden",
    });
    expect((await push(post(pushBody))).status).toBe(403);
  });
});
