import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET as getCalcFacts } from "./calc-facts/route";
import { GET as getFavorites } from "./favorites/route";
import { GET as getRoadmap } from "./roadmap/route";

/**
 * The account reads a page makes on load (`lib/account/read-own.ts`): the
 * user always comes from the session (the handlers take no request at all),
 * a missing session answers the same empty value the old server actions did,
 * and nothing may be stored by a browser or a CDN. Session and readers are
 * stubbed; the readers have their own tests.
 */

const { session, readers } = vi.hoisted(() => ({
  session: {
    current: { user: { id: "u1" } } as { user: { id: string } } | null,
  },
  readers: {
    readCalcFacts: vi.fn(async (userId: string) => ({ userId })),
    loadRoadmap: vi.fn(async (userId: string) => ({
      signedIn: true,
      roadmap: null,
      readFailed: false,
      facts: { userId },
    })),
    loadFavorites: vi.fn(async (userId: string) => [
      { itemType: "calculator", itemId: `tdee-${userId}` },
    ]),
  },
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => session.current,
}));
vi.mock("@/lib/calculators/read-facts", () => ({
  readCalcFacts: readers.readCalcFacts,
}));
vi.mock("@/lib/roadmap/load", () => ({ loadRoadmap: readers.loadRoadmap }));
vi.mock("@/lib/favorites/read", () => ({
  loadFavorites: readers.loadFavorites,
}));

const ROUTES = [
  {
    name: "calc-facts",
    get: getCalcFacts,
    reader: readers.readCalcFacts,
    signedOut: null,
  },
  {
    name: "roadmap",
    get: getRoadmap,
    reader: readers.loadRoadmap,
    signedOut: { signedIn: false },
  },
  {
    name: "favorites",
    get: getFavorites,
    reader: readers.loadFavorites,
    signedOut: [],
  },
] as const;

beforeEach(() => {
  session.current = { user: { id: "u1" } };
  for (const r of ROUTES) r.reader.mockClear();
});

describe.each(ROUTES)("GET /api/me/$name", ({ get, reader, signedOut }) => {
  it("reads the session's own account and marks the answer private", async () => {
    const res = await get();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(reader).toHaveBeenCalledTimes(1);
    expect(reader).toHaveBeenCalledWith("u1");
    expect(JSON.stringify(await res.json())).toContain("u1");
  });

  it("answers a missing session with the empty value and reads nothing", async () => {
    session.current = null;
    const res = await get();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.json()).toEqual(signedOut);
    expect(reader).not.toHaveBeenCalled();
  });

  it("never answers a failed read with the empty value", async () => {
    // Next turns the rejection into a 500, which `readOwn` reads as null:
    // "couldn't read", never "nothing there".
    reader.mockRejectedValueOnce(new Error("db down"));
    await expect(get()).rejects.toThrow("db down");
  });
});
