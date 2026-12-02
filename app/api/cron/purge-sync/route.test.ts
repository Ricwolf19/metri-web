import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The daily tombstone purge pauses with sync (owner's call, 2026-12-01): the
 * 90-day window assumes devices keep pulling, and none does while sync is
 * paused, so a purge then would lose deletions and bring rows back on resume.
 */

const mock = vi.hoisted(() => ({
  paused: true,
  purgeTombstones: vi.fn(),
}));

vi.mock("@/lib/sync/paused", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/sync/paused")>()),
  get SYNC_PAUSED() {
    return mock.paused;
  },
}));
vi.mock("@/lib/sync/store", () => ({ purgeTombstones: mock.purgeTombstones }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));
vi.mock("@/lib/log/logger", () => ({
  event: { info: vi.fn(), error: vi.fn() },
}));

const { GET } = await import("./route");

const SECRET = "cron-secret";
const cron = (token = SECRET) =>
  new Request("https://metri.test/api/cron/purge-sync", {
    headers: { authorization: `Bearer ${token}` },
  });

beforeEach(() => {
  vi.stubEnv("CRON_SECRET", SECRET);
  mock.paused = true;
  mock.purgeTombstones.mockReset();
});

describe("purge-sync while sync is paused", () => {
  it("purges nothing and says it is paused", async () => {
    const res = await GET(cron());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, purged: 0, paused: true });
    expect(mock.purgeTombstones).not.toHaveBeenCalled();
  });

  it("still refuses a request without the cron secret", async () => {
    const res = await GET(cron("wrong"));
    expect(res.status).toBe(401);
    expect(mock.purgeTombstones).not.toHaveBeenCalled();
  });
});

describe("purge-sync with sync running", () => {
  it("purges as before", async () => {
    mock.paused = false;
    mock.purgeTombstones.mockResolvedValue(3);
    const res = await GET(cron());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, purged: 3 });
    expect(mock.purgeTombstones).toHaveBeenCalledOnce();
  });
});
