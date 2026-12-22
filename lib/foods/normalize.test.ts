import { describe, expect, it } from "vitest";

import errorIp from "./fixtures/error-ip.json";
import foodBrand from "./fixtures/food-brand.json";
import foodGeneric from "./fixtures/food-generic.json";
import foodUnweighed from "./fixtures/food-unweighed.json";
import searchMany from "./fixtures/search-many.json";
import searchNone from "./fixtures/search-none.json";
import searchOne from "./fixtures/search-one.json";
import {
  fatSecretErrorCode,
  isRestaurant,
  normalizeFood,
  normalizeSearch,
  parseDescription,
} from "./normalize";

describe("a search hit's summary line", () => {
  it("reads the serving and its numbers", () => {
    expect(
      parseDescription(
        "Per 1 sandwich - Calories: 590kcal | Fat: 34.00g | Carbs: 46.00g | Protein: 25.00g",
      ),
    ).toEqual({
      serving: { text: "1 sandwich", grams: null },
      kcal: 590,
      proteinG: 25,
      carbsG: 46,
      fatG: 34,
    });
  });

  it("knows the grams when the serving is a weight (a millilitre as a gram)", () => {
    expect(
      parseDescription(
        "Per 100g - Calories: 22kcal | Fat: 0.34g | Carbs: 3.28g | Protein: 3.09g",
      )?.serving,
    ).toEqual({ text: "100g", grams: 100 });
    expect(
      parseDescription(
        "Per 250ml - Calories: 120kcal | Fat: 5.00g | Carbs: 12.00g | Protein: 8.00g",
      )?.serving.grams,
    ).toBe(250);
  });

  it("reads nothing from a line FatSecret does not write", () => {
    expect(parseDescription("A description FatSecret never writes")).toBeNull();
    expect(parseDescription("")).toBeNull();
  });
});

describe("normalizeSearch", () => {
  it("reads a page of hits, leaving out a line it cannot read", () => {
    const page = normalizeSearch(searchMany);
    expect(page.page).toBe(0);
    expect(page.hasMore).toBe(true);
    expect(page.foods.map((f) => f.id)).toEqual([
      "6779",
      "1641",
      "4096132",
      "777001",
    ]);
    expect(page.foods[0]).toEqual({
      id: "6779",
      name: "Big Mac",
      brand: "McDonald's",
      restaurant: true,
      serving: { text: "1 sandwich", grams: null },
      kcal: 590,
      proteinG: 25,
      carbsG: 46,
      fatG: 34,
    });
  });

  it("gives a generic food no brand and no restaurant", () => {
    const chicken = normalizeSearch(searchMany).foods[1];
    expect(chicken).toMatchObject({ brand: null, restaurant: false });
    expect(chicken.serving).toEqual({ text: "100g", grams: 100 });
  });

  it("tells a chain from a store brand", () => {
    const [, , pizza, milk] = normalizeSearch(searchMany).foods;
    expect(pizza).toMatchObject({ brand: "Domino's Pizza", restaurant: true });
    expect(milk).toMatchObject({ brand: "Great Value", restaurant: false });
  });

  it("reads a single hit, which FatSecret sends as an object", () => {
    const page = normalizeSearch(searchOne);
    expect(page.foods).toHaveLength(1);
    expect(page.foods[0]).toMatchObject({
      name: "Jr. Cheeseburger",
      brand: "Wendy's",
      restaurant: true,
    });
    expect(page.hasMore).toBe(false);
  });

  it("reads no hits, and junk, as an empty page", () => {
    expect(normalizeSearch(searchNone)).toEqual({
      foods: [],
      page: 0,
      hasMore: false,
    });
    expect(normalizeSearch(null).foods).toEqual([]);
    expect(normalizeSearch({ foods: "x" }).foods).toEqual([]);
  });
});

describe("normalizeFood", () => {
  it("scales a brand food's one serving to 100 g", () => {
    const food = normalizeFood(foodBrand);
    expect(food).toEqual({
      id: "6779",
      name: "Big Mac",
      brand: "McDonald's",
      restaurant: true,
      per100: {
        kcal: 269.4,
        proteinG: 11.42,
        carbsG: 21,
        fatG: 15.53,
        fiberG: 1.37,
        sugarsG: 4.11,
        satFatG: 5.02,
        sodiumMg: 479.5,
      },
      servingG: 219,
      servings: [{ text: "1 sandwich", grams: 219 }],
    });
  });

  it("reads a generic food from its 100 g serving, and lists every weighed one", () => {
    const food = normalizeFood(foodGeneric);
    expect(food?.per100).toEqual({
      kcal: 195,
      proteinG: 29.55,
      carbsG: 0,
      fatG: 7.72,
      fiberG: 0,
      sugarsG: 0,
      satFatG: 2.17,
      sodiumMg: 393,
    });
    expect(food?.servingG).toBe(100);
    // The piece with no weight is left out; the ounce is weighed in grams.
    expect(food?.servings).toEqual([
      {
        text: "1 oz, with bone cooked (yield after bone removed)",
        grams: 84,
      },
      { text: "100 g", grams: 100 },
      { text: "1 oz boneless", grams: 32 },
    ]);
  });

  it("keeps an unknown nutrient unknown, never 0", () => {
    const food = normalizeFood(foodGeneric);
    expect(food?.per100.fiberG).toBe(0);
    const first = normalizeFood({
      food: {
        ...foodGeneric.food,
        servings: { serving: [foodGeneric.food.servings.serving[0]] },
      },
    });
    expect(first?.per100).toMatchObject({
      fiberG: null,
      sugarsG: null,
      satFatG: null,
    });
  });

  it("reads nothing when no serving has a weight to scale from", () => {
    expect(normalizeFood(foodUnweighed)).toBeNull();
  });

  it("reads nothing from junk", () => {
    expect(normalizeFood(null)).toBeNull();
    expect(normalizeFood({ food: { food_id: "1" } })).toBeNull();
  });
});

describe("isRestaurant", () => {
  it.each([
    ["McDonald's", true],
    ["Wendy's", true],
    ["Little Caesars", true],
    ["Subway", true],
    ["Domino's Pizza", true],
    ["Burger King", true],
    ["KFC", true],
    ["Starbucks", true],
    ["Great Value", false],
    ["Bimbo", false],
    [null, false],
  ])("%s → %s", (brand, expected) => {
    expect(isRestaurant(brand)).toBe(expected);
  });
});

describe("fatSecretErrorCode", () => {
  it("reads the code of a refusal FatSecret answers with a 200", () => {
    expect(fatSecretErrorCode(errorIp)).toBe(21);
    expect(fatSecretErrorCode(searchOne)).toBeNull();
    expect(fatSecretErrorCode({ error: "invalid_client" })).toBeNull();
  });
});
