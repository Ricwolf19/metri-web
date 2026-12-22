import { describe, expect, it } from "vitest";

import { createTtlCache } from "./ttl-cache";

describe("createTtlCache", () => {
  it("keeps an entry for its time, then forgets it", () => {
    let now = 0;
    const cache = createTtlCache<number>({
      ttlMs: 100,
      max: 10,
      now: () => now,
    });
    cache.set("a", 1);
    now = 99;
    expect(cache.get("a")).toBe(1);
    now = 100;
    expect(cache.get("a")).toBeUndefined();
  });

  it("drops the oldest entry past its size", () => {
    const cache = createTtlCache<number>({ ttlMs: 1000, max: 2 });
    cache.set("a", 1);
    cache.set("b", 2);
    cache.set("c", 3);
    expect(cache.get("a")).toBeUndefined();
    expect([cache.get("b"), cache.get("c")]).toEqual([2, 3]);
  });

  it("keeps a null value, as an answer", () => {
    const cache = createTtlCache<number | null>({ ttlMs: 1000, max: 2 });
    cache.set("none", null);
    expect(cache.get("none")).toBeNull();
  });
});
