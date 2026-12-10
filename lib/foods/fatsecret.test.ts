import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import errorIp from "./fixtures/error-ip.json";
import foodBrand from "./fixtures/food-brand.json";
import searchOne from "./fixtures/search-one.json";

/**
 * The FatSecret client against a stubbed `fetch`: the token is asked for once
 * and reused, a refused token is replaced once, results are kept briefly, and
 * without both keys nothing is fetched at all. Each test loads the module
 * afresh, so the token and the caches start empty.
 */

type Call = { url: string; init?: RequestInit };

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const TOKEN = { access_token: "t1", token_type: "Bearer", expires_in: 86400 };

let calls: Call[];
let answers: ((call: Call) => Response)[];

const load = async () => {
  vi.resetModules();
  return import("./fatsecret");
};

beforeEach(() => {
  calls = [];
  answers = [];
  vi.stubEnv("FATSECRET_CLIENT_ID", "id");
  vi.stubEnv("FATSECRET_CLIENT_SECRET", "secret");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string | URL, init?: RequestInit) => {
      const call = { url: String(url), init };
      calls.push(call);
      const answer = answers.shift();
      if (!answer) throw new Error(`unexpected fetch ${call.url}`);
      return answer(call);
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the FatSecret client", () => {
  it("is off, and fetches nothing, without both keys", async () => {
    vi.stubEnv("FATSECRET_CLIENT_SECRET", "");
    const { searchFoods, getFood } = await load();
    expect(await searchFoods("big mac", 0)).toEqual({ status: "off" });
    expect(await getFood("6779")).toEqual({ status: "off" });
    expect(calls).toHaveLength(0);
  });

  it("asks for a token with the client credentials, then searches with it", async () => {
    answers.push(
      () => json(TOKEN),
      () => json(searchOne),
    );
    const { searchFoods } = await load();
    const found = await searchFoods("cheeseburger", 0);
    expect(found).toMatchObject({
      status: "ok",
      value: { foods: [{ id: "41963", restaurant: true }] },
    });

    const [token, search] = calls;
    expect(token.url).toBe("https://oauth.fatsecret.com/connect/token");
    expect(new Headers(token.init?.headers).get("authorization")).toBe(
      `Basic ${btoa("id:secret")}`,
    );
    expect(String(token.init?.body)).toContain("grant_type=client_credentials");
    expect(String(token.init?.body)).toContain("scope=basic");

    const url = new URL(search.url);
    expect(url.pathname).toBe("/rest/foods/search/v1");
    expect(url.searchParams.get("search_expression")).toBe("cheeseburger");
    expect(url.searchParams.get("format")).toBe("json");
    expect(new Headers(search.init?.headers).get("authorization")).toBe(
      "Bearer t1",
    );
  });

  it("reuses its token, and answers a repeated search from memory", async () => {
    answers.push(
      () => json(TOKEN),
      () => json(searchOne),
      () => json(foodBrand),
    );
    const { searchFoods, getFood } = await load();
    await searchFoods("cheeseburger", 0);
    await searchFoods("Cheeseburger", 0);
    await getFood("6779");
    expect(calls.map((c) => new URL(c.url).pathname)).toEqual([
      "/connect/token",
      "/rest/foods/search/v1",
      "/rest/food/v4",
    ]);
  });

  it("replaces a token FatSecret refuses, once", async () => {
    answers.push(
      () => json(TOKEN),
      () => json({ error: { code: 13, message: "Invalid token" } }),
      () => json({ ...TOKEN, access_token: "t2" }),
      () => json(searchOne),
    );
    const { searchFoods } = await load();
    expect((await searchFoods("cheeseburger", 0)).status).toBe("ok");
    expect(new Headers(calls[3].init?.headers).get("authorization")).toBe(
      "Bearer t2",
    );
  });

  it("throws FatSecret's refusal with its code (21: the address is not allow-listed)", async () => {
    answers.push(
      () => json(TOKEN),
      () => json(errorIp),
    );
    const { searchFoods, FatSecretError } = await load();
    const failure = await searchFoods("cheeseburger", 0).catch((e) => e);
    expect(failure).toBeInstanceOf(FatSecretError);
    expect(failure).toMatchObject({ status: 200, code: 21 });
  });

  it("throws when the token itself is refused", async () => {
    answers.push(() => json({ error: "invalid_client" }, 400));
    const { searchFoods, FatSecretError } = await load();
    const failure = await searchFoods("cheeseburger", 0).catch((e) => e);
    expect(failure).toBeInstanceOf(FatSecretError);
    expect(failure).toMatchObject({ status: 400, code: null });
  });

  it("reads an unknown food id as no food", async () => {
    answers.push(
      () => json(TOKEN),
      () => json({ error: { code: 106, message: "Invalid ID" } }),
    );
    const { getFood } = await load();
    expect(await getFood("1")).toEqual({ status: "ok", value: null });
  });
});
