import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: () => {} }));

import {
  browseFromParams,
  browseQuery,
  DEFAULT_BROWSE,
  isDefaultBrowse,
} from "./browse";
import { foodsInCategory } from "./catalog";
import { browseCatalog, PACKAGED_LIMIT } from "./catalog-search";
import { CATEGORY_PAGE_SIZE, FOOD_CATEGORIES, FOOD_COUNT } from "./library";

const read = (qs: string) => browseFromParams(new URLSearchParams(qs));

describe("the browse in the URL", () => {
  it("round-trips through the query string", () => {
    const b = {
      q: "rice",
      sort: "protein-desc",
      staples: true,
      source: "usda",
    } as const;
    expect(read(browseQuery(b).slice(1))).toEqual(b);
  });

  it("writes nothing for the default, and reads junk as it", () => {
    expect(browseQuery(DEFAULT_BROWSE)).toBe("");
    expect(browseQuery({ ...DEFAULT_BROWSE, q: "   " })).toBe("");
    expect(read("sort=price&staples=yes&source=web")).toEqual(DEFAULT_BROWSE);
    expect(isDefaultBrowse(read("source=packaged"))).toBe(false);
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
    source: "all" as const,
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

  it("groups the packaged products a query finds under the catalogue", async () => {
    const r = await browseCatalog({ ...base, key: "galleta", locale: "es" });
    expect(r.packaged.length).toBe(PACKAGED_LIMIT);
    expect(r.packagedTotal).toBeGreaterThan(PACKAGED_LIMIT);
    expect(r.sources.packaged).toBe(r.packagedTotal);
    const usda = await browseCatalog({
      ...base,
      key: "galleta",
      source: "usda",
    });
    expect(usda.packaged).toEqual([]);
    expect(usda.foods).toEqual(
      (await browseCatalog({ ...base, key: "galleta" })).foods,
    );
  });

  it("pages the packaged products alone, sorted, unknowns last", async () => {
    const r = await browseCatalog({
      ...base,
      source: "packaged",
      sort: "protein-desc",
      page: 2,
    });
    expect(r.foods).toEqual([]);
    expect(r.packaged.length).toBe(CATEGORY_PAGE_SIZE);
    expect(r.total).toBe(r.packagedTotal);
    expect(r.page).toBe(2);
    const p = r.packaged.map((f) => f.proteinG ?? -1);
    expect(p).toEqual([...p].sort((a, b) => b - a));
    const end = await browseCatalog({
      ...base,
      source: "packaged",
      sort: "protein-desc",
      page: 1000,
    });
    expect(end.packaged.at(-1)?.proteinG).toBeNull();
  });

  it("looks a barcode up directly", async () => {
    const r = await browseCatalog({ ...base, key: "7501055300075" });
    expect(r.packaged.map((f) => f.code)).toEqual(["7501055300075"]);
    // Written as a GTIN-14, it is canonicalised to the same product.
    const gtin14 = await browseCatalog({ ...base, key: "07501055300075" });
    expect(gtin14.packaged.map((f) => f.code)).toEqual(["7501055300075"]);
    const typo = await browseCatalog({ ...base, key: "7501055300076" });
    expect(typo.packaged).toEqual([]);
  });

  it("lists no packaged product on a shelf or among the staples", async () => {
    const shelf = await browseCatalog({
      ...base,
      key: "galleta",
      category: "grains",
    });
    expect(shelf.packaged).toEqual([]);
    const staples = await browseCatalog({
      ...base,
      key: "galleta",
      staples: true,
    });
    expect(staples.packaged).toEqual([]);
  });
});
