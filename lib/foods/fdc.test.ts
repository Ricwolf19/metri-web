import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import foodBranded from "./fixtures/fdc-food-branded.json";
import searchBranded from "./fixtures/fdc-search-branded.json";

/**
 * The FDC client against a stubbed `fetch`: off without a key (DEMO_KEY only
 * in development), the key in a header and never in the URL, the folded words
 * and FDC's 1-based page, a 404 read as no food, and every other failure
 * thrown (so `use cache` never keeps it). The cache itself is Next's: the
 * directive is inert here, and `cacheLife`/`cacheTag` are stubbed.
 */

const cache = vi.hoisted(() => ({
  tags: [] as string[],
  lives: [] as unknown[],
}));

vi.mock("next/cache", () => ({
  cacheLife: (life: unknown) => cache.lives.push(life),
  cacheTag: (...tags: string[]) => cache.tags.push(...tags),
}));

type Call = { url: string; init?: RequestInit };
let calls: Call[];
let answer: () => Response;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const load = async () => {
  vi.resetModules();
  return import("./fdc");
};

beforeEach(() => {
  calls = [];
  cache.tags = [];
  cache.lives = [];
  answer = () => json(searchBranded);
  vi.stubEnv("FDC_API_KEY", "k1");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string | URL, init?: RequestInit) => {
      calls.push({ url: String(url), init });
      return answer();
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the FDC client", () => {
  it("is off, and fetches nothing, without a key outside development", async () => {
    vi.stubEnv("FDC_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const { searchFoods, getFood } = await load();
    expect(await searchFoods("yogurt", 0)).toEqual({ status: "off" });
    expect(await getFood("2038865")).toEqual({ status: "off" });
    expect(calls).toHaveLength(0);
  });

  it("uses USDA's DEMO_KEY in development only", async () => {
    vi.stubEnv("FDC_API_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    const { fdcKey } = await load();
    expect(fdcKey()).toBe("DEMO_KEY");
    vi.stubEnv("NODE_ENV", "test");
    expect(fdcKey()).toBeNull();
  });

  it("searches the four data types for the folded words, the key in a header", async () => {
    const { searchFoods } = await load();
    const found = await searchFoods("Greek Yogurt", 2);
    expect(found.status).toBe("ok");
    // A GET search with `dataType` is refused at random by FDC's gateway.
    const { url, init } = calls[0]!;
    expect(url).toBe("https://api.nal.usda.gov/fdc/v1/foods/search");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      query: "greek yogurt",
      pageNumber: 3,
      pageSize: 20,
      dataType: ["Branded", "Foundation", "SR Legacy", "Survey (FNDDS)"],
    });
    const headers = new Headers(init?.headers);
    expect(headers.get("x-api-key")).toBe("k1");
    expect(headers.get("content-type")).toBe("application/json");
    expect(cache.tags).toEqual(["foods:usda", "foods:usda:search"]);
    expect(cache.lives[0]).toMatchObject({
      revalidate: 86_400,
      expire: 2_592_000,
    });
  });

  it("reads a food, and a 404 as no food", async () => {
    const { getFood } = await load();
    answer = () => json(foodBranded);
    const found = await getFood("2038865");
    expect(found.status === "ok" && found.value?.brand).toBe("Chobani");
    expect(calls[0]!.url).toBe("https://api.nal.usda.gov/fdc/v1/food/2038865");
    expect(calls[0]!.init?.method).toBe("GET");
    expect(cache.tags).toContain("foods:usda:food:2038865");
    answer = () => new Response("", { status: 404 });
    expect(await getFood("999999999")).toEqual({ status: "ok", value: null });
  });

  it("throws FDC's status on a refusal, and 0 when it never answered", async () => {
    const { searchFoods, getFood, FdcError } = await load();
    answer = () => json({ error: { code: "OVER_RATE_LIMIT" } }, 429);
    await expect(searchFoods("yogurt", 0)).rejects.toEqual(new FdcError(429));
    answer = () => {
      throw new TypeError("fetch failed");
    };
    await expect(getFood("1")).rejects.toMatchObject({ status: 0 });
  });

  it("reads the status back from an error rebuilt by the cache", async () => {
    const { fdcStatus, FdcError } = await load();
    const rebuilt = new Error(new FdcError(429).message);
    rebuilt.name = "FdcError";
    expect(fdcStatus(rebuilt)).toBe(429);
    expect(fdcStatus(new FdcError(0))).toBe(0);
    expect(fdcStatus(new TypeError("fetch failed"))).toBeNull();
  });
});
