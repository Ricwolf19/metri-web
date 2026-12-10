import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The food search proxy's gate and its answers: account holders only (the
 * session's user, nothing from the request), within the account's allowance,
 * private answers, and a FatSecret failure logged by status and code only —
 * never the query, never the account. FatSecret itself is stubbed; its client
 * has its own tests.
 */

const { state, upstream, logged } = vi.hoisted(() => ({
  state: {
    session: { user: { id: "u1" } } as { user: { id: string } } | null,
    allowed: true,
    keys: [] as string[],
  },
  upstream: {
    searchFoods: vi.fn(),
    getFood: vi.fn(),
  },
  logged: [] as unknown[],
}));

vi.mock("@/lib/auth/session", () => ({
  getSession: async () => state.session,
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
    info: () => {},
    warn: () => {},
  },
}));
vi.mock("@/lib/foods/fatsecret", async (original) => ({
  ...(await original<typeof import("@/lib/foods/fatsecret")>()),
  searchFoods: upstream.searchFoods,
  getFood: upstream.getFood,
}));

const { GET: search } = await import("./search/route");
const { GET: food } = await import("./[id]/route");
const { FatSecretError } = await import("@/lib/foods/fatsecret");

const PAGE = {
  foods: [
    {
      id: "6779",
      name: "Big Mac",
      brand: "McDonald's",
      restaurant: true,
      serving: { text: "1 sandwich", grams: null },
      kcal: 590,
      proteinG: 25,
      carbsG: 46,
      fatG: 34,
    },
  ],
  page: 0,
  hasMore: false,
};

const searchFor = (query: string) =>
  search(new Request(`https://metrifitness.com/api/foods/search?${query}`));
const foodFor = (id: string) =>
  food(new Request(`https://metrifitness.com/api/foods/${id}`), {
    params: Promise.resolve({ id }),
  });

beforeEach(() => {
  state.session = { user: { id: "u1" } };
  state.allowed = true;
  state.keys = [];
  logged.length = 0;
  upstream.searchFoods.mockReset();
  upstream.getFood.mockReset();
});

describe("GET /api/foods/search", () => {
  it("answers an account holder's search, privately", async () => {
    upstream.searchFoods.mockResolvedValue({ status: "ok", value: PAGE });
    const res = await searchFor("q=%20big%20%20mac%20&page=1");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.json()).toEqual(PAGE);
    expect(upstream.searchFoods).toHaveBeenCalledWith("big mac", 1);
    // Counted against the session's own account.
    expect(state.keys).toEqual(["u1|/foods"]);
  });

  it("refuses without a session, and asks FatSecret nothing", async () => {
    state.session = null;
    const res = await searchFor("q=big+mac");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
    expect(upstream.searchFoods).not.toHaveBeenCalled();
  });

  it("refuses past the allowance with the wait", async () => {
    state.allowed = false;
    const res = await searchFor("q=big+mac");
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("42");
    expect(upstream.searchFoods).not.toHaveBeenCalled();
  });

  it("refuses a query with no words, or a page out of range", async () => {
    expect((await searchFor("q=%20")).status).toBe(400);
    expect((await searchFor("q=big+mac&page=50")).status).toBe(400);
    expect(upstream.searchFoods).not.toHaveBeenCalled();
  });

  it("says food search is off until its keys are set", async () => {
    upstream.searchFoods.mockResolvedValue({ status: "off" });
    const res = await searchFor("q=big+mac");
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "food_search_off" });
  });

  it("answers a FatSecret failure 502, logging neither the query nor the account", async () => {
    upstream.searchFoods.mockRejectedValue(new FatSecretError(200, 21));
    const res = await searchFor("q=secret+snack");
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "upstream" });
    const line = JSON.stringify(logged);
    expect(line).toContain('"code":21');
    expect(line).not.toContain("secret snack");
    expect(line).not.toContain("u1");
  });
});

describe("GET /api/foods/[id]", () => {
  it("answers a food per 100 g", async () => {
    const detail = { id: "6779", name: "Big Mac" };
    upstream.getFood.mockResolvedValue({ status: "ok", value: detail });
    const res = await foodFor("6779");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(await res.json()).toEqual({ food: detail });
  });

  it("answers 404 for a food with no weight to save", async () => {
    upstream.getFood.mockResolvedValue({ status: "ok", value: null });
    expect((await foodFor("555")).status).toBe(404);
  });

  it("refuses an id that is not FatSecret's", async () => {
    expect((await foodFor("..%2Fme")).status).toBe(400);
    expect(upstream.getFood).not.toHaveBeenCalled();
  });

  it("refuses without a session", async () => {
    state.session = null;
    expect((await foodFor("6779")).status).toBe(401);
    expect(upstream.getFood).not.toHaveBeenCalled();
  });
});
