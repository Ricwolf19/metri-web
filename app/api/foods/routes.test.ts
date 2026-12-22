import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The food search proxy's gate and its answers: public (no session read),
 * counted per hashed address, success cached at the CDN and errors never,
 * and an FDC failure logged by its outcome and status only — never the words,
 * the id or the address. FDC itself is stubbed; its client has its own tests.
 */

const { state, upstream, logged } = vi.hoisted(() => ({
  state: { allowed: true, keyed: true, keys: [] as string[] },
  upstream: { searchFoods: vi.fn(), getFood: vi.fn() },
  logged: [] as unknown[],
}));

vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.mock("@/lib/auth/session", () => ({
  getSession: () => {
    throw new Error("the food routes never read a session");
  },
}));
vi.mock("@/lib/auth/rate-limit", () => ({
  createRateLimitStore: () => ({
    consume: async (key: string) => {
      state.keys.push(key);
      return state.allowed
        ? { allowed: true, retryAfter: null }
        : { allowed: false, retryAfter: 42 };
    },
  }),
}));
vi.mock("@/lib/log/logger", () => ({
  event: {
    error: (...args: unknown[]) => logged.push(args),
    info: (...args: unknown[]) => logged.push(args),
    warn: () => {},
  },
}));
vi.mock("@/lib/foods/fdc", async (original) => ({
  ...(await original<typeof import("@/lib/foods/fdc")>()),
  fdcKey: () => (state.keyed ? "k" : null),
  searchFoods: upstream.searchFoods,
  getFood: upstream.getFood,
}));

const { GET: search } = await import("./search/route");
const { GET: food } = await import("./[id]/route");
const { FdcError } = await import("@/lib/foods/fdc");

const PUBLIC = "public, s-maxage=86400, stale-while-revalidate=604800";
const IP = "203.0.113.7";

const PAGE = {
  foods: [
    {
      id: "2038865",
      source: "usda",
      dataType: "Branded",
      name: "Greek yogurt",
      brand: "Chobani",
      restaurant: false,
      serving: { text: "1 container", grams: 150 },
      kcal: 120,
      proteinG: 13,
      carbsG: 16.1,
      fatG: 0,
    },
  ],
  page: 0,
  hasMore: false,
};

const headers = { "x-vercel-forwarded-for": IP };
const searchFor = (query: string) =>
  search(
    new Request(`https://metrifitness.com/api/foods/search?${query}`, {
      headers,
    }),
  );
const foodFor = (id: string) =>
  food(new Request(`https://metrifitness.com/api/foods/${id}`, { headers }), {
    params: Promise.resolve({ id }),
  });

beforeEach(() => {
  state.allowed = true;
  state.keyed = true;
  state.keys = [];
  logged.length = 0;
  upstream.searchFoods.mockReset();
  upstream.getFood.mockReset();
});

describe("GET /api/foods/search", () => {
  it("answers anyone, cached at the CDN for a day", async () => {
    upstream.searchFoods.mockResolvedValue({ status: "ok", value: PAGE });
    const res = await searchFor("q=%20greek%20%20yogurt%20&page=1");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(PUBLIC);
    expect(await res.json()).toEqual(PAGE);
    expect(upstream.searchFoods).toHaveBeenCalledWith("greek yogurt", 1);
    // Counted by the address, hashed: the key never holds it.
    expect(state.keys).toHaveLength(1);
    expect(state.keys[0]).toMatch(/^[0-9a-f]{32}\|\/foods$/);
    expect(state.keys[0]).not.toContain(IP);
  });

  it("counts two addresses apart", async () => {
    upstream.searchFoods.mockResolvedValue({ status: "ok", value: PAGE });
    await searchFor("q=yogurt");
    await search(
      new Request("https://metrifitness.com/api/foods/search?q=yogurt", {
        headers: { "x-forwarded-for": "198.51.100.2, 10.0.0.1" },
      }),
    );
    expect(new Set(state.keys).size).toBe(2);
  });

  it("refuses past the allowance with the wait, uncached", async () => {
    state.allowed = false;
    const res = await searchFor("q=yogurt");
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("42");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "rate_limited" });
    expect(upstream.searchFoods).not.toHaveBeenCalled();
  });

  it("refuses a query with no words, or a page out of range, uncounted", async () => {
    expect((await searchFor("q=%20")).status).toBe(400);
    const res = await searchFor("q=yogurt&page=50");
    expect(res.status).toBe(400);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(upstream.searchFoods).not.toHaveBeenCalled();
    expect(state.keys).toEqual([]);
  });

  it("says food search is off without a key, uncounted", async () => {
    state.keyed = false;
    const res = await searchFor("q=yogurt");
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "food_search_off" });
    expect(state.keys).toEqual([]);
  });

  it("answers an FDC failure 502, logging neither the words nor the address", async () => {
    upstream.searchFoods.mockRejectedValue(new FdcError(429));
    const res = await searchFor("q=secret+snack");
    expect(res.status).toBe(502);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "upstream" });
    const line = JSON.stringify(logged);
    expect(line).toContain('"status":429');
    expect(line).not.toContain("secret");
    expect(line).not.toContain(IP);
  });
});

describe("GET /api/foods/[id]", () => {
  it("answers a food per 100 g, cached at the CDN", async () => {
    const detail = { id: "2038865", name: "Greek yogurt" };
    upstream.getFood.mockResolvedValue({ status: "ok", value: detail });
    const res = await foodFor("2038865");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(PUBLIC);
    expect(await res.json()).toEqual({ food: detail });
    expect(upstream.getFood).toHaveBeenCalledWith("2038865");
  });

  it("answers 404 for no such food, uncached", async () => {
    upstream.getFood.mockResolvedValue({ status: "ok", value: null });
    const res = await foodFor("999999999");
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "not_found" });
  });

  it("refuses an id that is not an fdcId", async () => {
    expect((await foodFor("..%2Fme")).status).toBe(400);
    expect((await foodFor("0042")).status).toBe(400);
    expect(upstream.getFood).not.toHaveBeenCalled();
  });

  it("refuses past the allowance", async () => {
    state.allowed = false;
    expect((await foodFor("2038865")).status).toBe(429);
    expect(upstream.getFood).not.toHaveBeenCalled();
  });

  it("answers 502 when FDC never answered", async () => {
    upstream.getFood.mockRejectedValue(new FdcError(0));
    const res = await foodFor("2038865");
    expect(res.status).toBe(502);
    expect(JSON.stringify(logged)).not.toContain("2038865");
  });
});
