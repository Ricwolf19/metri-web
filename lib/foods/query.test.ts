import { describe, expect, it } from "vitest";

import { MAX_QUERY, foodId, searchPage, searchQuery } from "./query";

describe("searchQuery", () => {
  it("trims and collapses the words", () => {
    expect(searchQuery("  big   mac ")).toBe("big mac");
  });

  it("refuses fewer than two characters", () => {
    expect(searchQuery(null)).toBeNull();
    expect(searchQuery(" a ")).toBeNull();
  });

  it("caps a long query", () => {
    expect(searchQuery("x".repeat(200))).toHaveLength(MAX_QUERY);
  });
});

describe("searchPage", () => {
  it("reads 0 when absent and a page up to the cap", () => {
    expect(searchPage(null)).toBe(0);
    expect(searchPage("3")).toBe(3);
  });

  it("refuses anything else", () => {
    expect(searchPage("10")).toBeNull();
    expect(searchPage("-1")).toBeNull();
    expect(searchPage("1.5")).toBeNull();
  });
});

describe("foodId", () => {
  it("takes an fdcId's digits only", () => {
    expect(foodId("2038865")).toBe("2038865");
    expect(foodId("0123")).toBeNull();
    expect(foodId("67x")).toBeNull();
    expect(foodId("../me")).toBeNull();
  });
});
