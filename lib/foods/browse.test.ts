import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: () => {} }));

import {
  browseFromParams,
  browseQuery,
  DEFAULT_BROWSE,
  isDefaultBrowse,
} from "./browse";
import { foodsInCategory } from "./catalog";
import { browseCatalog } from "./catalog-search";
import { CATEGORY_PAGE_SIZE, FOOD_CATEGORIES, FOOD_COUNT } from "./library";

const read = (qs: string) => browseFromParams(new URLSearchParams(qs));

describe("the browse in the URL", () => {
  it("round-trips through the query string", () => {
    const b = { q: "rice", sort: "protein-desc", staples: true } as const;
    expect(read(browseQuery(b).slice(1))).toEqual(b);
  });

  it("writes nothing for the default, and reads junk as it", () => {
    expect(browseQuery(DEFAULT_BROWSE)).toBe("");
    expect(browseQuery({ ...DEFAULT_BROWSE, q: "   " })).toBe("");
    expect(read("sort=price&staples=yes")).toEqual(DEFAULT_BROWSE);
    expect(isDefaultBrowse(read(""))).toBe(true);
    expect(isDefaultBrowse(read("q=egg"))).toBe(false);
  });
});

describe("browseCatalog", () => {
  const base = {
    key: "",
    locale: "en" as const,
    category: null,
    sort: "default" as const,
    staples: false,
    page: 1,
  };

  it("pages a shelf in the category pages' own order", async () => {
    const all = foodsInCategory("dairy");
    const page2 = await browseCatalog({ ...base, category: "dairy", page: 2 });
    expect(page2.total).toBe(all.length);
    expect(page2.foods.map((f) => f.id)).toEqual(
      all.slice(CATEGORY_PAGE_SIZE, 2 * CATEGORY_PAGE_SIZE).map((f) => f.id),
    );
  });

  it("counts every category whatever the chosen one", async () => {
    const r = await browseCatalog({ ...base, category: "fruit" });
    expect(FOOD_CATEGORIES.reduce((n, c) => n + r.counts[c], 0)).toBe(
      FOOD_COUNT,
    );
    expect(r.total).toBe(r.counts.fruit);
  });

  it("filters staples and sorts by protein", async () => {
    const r = await browseCatalog({
      ...base,
      staples: true,
      sort: "protein-desc",
    });
    expect(r.total).toBe(146);
    const protein = r.foods.map((f) => f.proteinG);
    expect(protein).toEqual([...protein].sort((a, b) => b - a));
  });

  it("searches within a category and clamps the page", async () => {
    const r = await browseCatalog({
      ...base,
      key: "rice",
      category: "grains",
      page: 999,
    });
    expect(r.page).toBe(r.pages);
    expect(r.foods.every((f) => f.category === "grains")).toBe(true);
  });
});
