import { describe, expect, it } from "vitest";

import appFoodBranded from "./fixtures/app-food-branded.json";
import appFoodFoundation from "./fixtures/app-food-foundation.json";
import appFood from "./fixtures/app-food.json";
import appSearchGeneric from "./fixtures/app-search-generic.json";
import appSearch from "./fixtures/app-search.json";
import foodBranded from "./fixtures/fdc-food-branded.json";
import foodFoundation from "./fixtures/fdc-food-foundation.json";
import foodSrLegacy from "./fixtures/fdc-food-sr-legacy.json";
import searchBranded from "./fixtures/fdc-search-branded.json";
import searchGeneric from "./fixtures/fdc-search-generic.json";
import {
  normalizeFood,
  normalizeSearch,
  sentenceCase,
  titleCase,
} from "./normalize";

/**
 * The `fdc-*.json` fixtures are FDC's own answers (`/v1/foods/search` for
 * "greek yogurt", and `/v1/food/{fdcId}` for 2038865, 170903 and 330137),
 * fetched 2026-12-21, trimmed of fields this reader never looks at
 * (ingredients, input foods, analysis details; a search hit's nutrients to
 * the ones read). The `app-*.json` fixtures are the routes' bodies for them,
 * which the app's tests read.
 */

const clone = <T>(value: T): T => structuredClone(value);

describe("the app's fixtures", () => {
  it("are this module's output for FDC's answers", () => {
    expect(normalizeSearch(searchBranded, 0)).toEqual(appSearch);
    expect(normalizeSearch(searchGeneric, 0)).toEqual(appSearchGeneric);
    expect({ food: normalizeFood(foodSrLegacy) }).toEqual(appFood);
    expect({ food: normalizeFood(foodBranded) }).toEqual(appFoodBranded);
    expect({ food: normalizeFood(foodFoundation) }).toEqual(appFoodFoundation);
  });
});

describe("normalizeSearch", () => {
  it("reads a Branded hit for its label's serving, with its brand", () => {
    const chobani = normalizeSearch(searchBranded, 0).foods.find(
      (f) => f.id === "2038865",
    );
    expect(chobani).toEqual({
      id: "2038865",
      source: "usda",
      dataType: "Branded",
      name: "Greek yogurt",
      brand: "Chobani",
      restaurant: false,
      serving: { text: "1 container", grams: 150 },
      // 80 kcal, 8.67 g protein per 100 g, for 150 g.
      kcal: 120,
      proteinG: 13,
      carbsG: 16.1,
      fatG: 0,
    });
  });

  it("reads a generic hit per 100 g, with no brand", () => {
    const [srLegacy, foundation, fndds] = normalizeSearch(
      searchGeneric,
      0,
    ).foods;
    expect(srLegacy).toMatchObject({
      id: "170903",
      dataType: "SR Legacy",
      name: "Yogurt, Greek, plain, lowfat",
      brand: null,
      serving: { text: "100 g", grams: 100 },
      kcal: 73,
      proteinG: 10,
    });
    expect(foundation?.dataType).toBe("Foundation");
    expect(fndds?.dataType).toBe("Survey (FNDDS)");
  });

  it("says whether there is another page", () => {
    expect(normalizeSearch(searchBranded, 0).hasMore).toBe(true);
    expect(normalizeSearch({ totalHits: 20, foods: [] }, 0)).toEqual({
      foods: [],
      page: 0,
      hasMore: false,
    });
    expect(normalizeSearch({ totalHits: 41, foods: [] }, 1).hasMore).toBe(true);
    expect(normalizeSearch(null, 3)).toEqual({
      foods: [],
      page: 3,
      hasMore: false,
    });
  });

  it("leaves out a hit with no energy, no id or another data type", () => {
    const raw = clone(searchBranded);
    const [first, second, third] = raw.foods;
    first.foodNutrients = first.foodNutrients.filter(
      (n) => n.nutrientId !== 1008,
    );
    (second as { fdcId: unknown }).fdcId = "x";
    (third as { dataType: string }).dataType = "Experimental";
    const ids = normalizeSearch(raw, 0).foods.map((f) => f.id);
    expect(ids).not.toContain(first.fdcId.toString());
    expect(ids).toHaveLength(raw.foods.length - 3);
  });

  it("leaves a missing macro null, never 0", () => {
    const raw = clone(searchGeneric);
    raw.foods[0].foodNutrients = raw.foods[0].foodNutrients.filter(
      (n) => n.nutrientId !== 1003,
    );
    expect(normalizeSearch(raw, 0).foods[0]?.proteinG).toBeNull();
  });
});

describe("normalizeFood", () => {
  it("reads a Branded food per 100 g with its label's serving", () => {
    expect(normalizeFood(foodBranded)).toEqual({
      id: "2038865",
      source: "usda",
      dataType: "Branded",
      name: "Greek yogurt",
      brand: "Chobani",
      restaurant: false,
      per100: {
        kcal: 80,
        proteinG: 8.7,
        carbsG: 10.7,
        fatG: 0,
        fiberG: 0,
        sugarsG: 8.7,
        satFatG: 0,
        sodiumMg: 43,
      },
      servingG: 150,
      servings: [{ text: "1 container", grams: 150 }],
    });
  });

  it("reads an SR Legacy food's portions in its own words", () => {
    expect(normalizeFood(foodSrLegacy)).toMatchObject({
      dataType: "SR Legacy",
      brand: null,
      per100: { kcal: 73, proteinG: 10, carbsG: 3.9, fatG: 1.9 },
      servingG: 200,
      servings: [{ text: "1 container (7 oz)", grams: 200 }],
    });
  });

  it("leaves what a Foundation food doesn't state null, and skips RACC", () => {
    const food = normalizeFood(foodFoundation);
    expect(food?.per100.fiberG).toBeNull();
    expect(food?.servings).toEqual([{ text: "1 container", grams: 156 }]);
  });

  it("takes Atwater energy when FDC states no plain energy", () => {
    const raw = clone(foodFoundation);
    raw.foodNutrients = raw.foodNutrients
      .filter((n) => n.nutrient.id !== 1008)
      .concat({
        type: "FoodNutrient",
        nutrient: {
          id: 2047,
          number: "957",
          name: "Energy (Atwater General Factors)",
          rank: 280,
          unitName: "kcal",
        },
        id: 1,
        amount: 62.4,
      } as (typeof raw.foodNutrients)[number]);
    expect(normalizeFood(raw)?.per100.kcal).toBe(62.4);
  });

  it("fills a Branded gap from its label, per 100 g", () => {
    const raw = clone(foodBranded);
    raw.foodNutrients = raw.foodNutrients.filter((n) => n.nutrient.id !== 1093);
    // The label says 64.5 mg sodium for the 150 g serving.
    expect(normalizeFood(raw)?.per100.sodiumMg).toBe(43);
  });

  it("is null without the energy or a macro: nothing is guessed", () => {
    const raw = clone(foodSrLegacy);
    raw.foodNutrients = raw.foodNutrients.filter((n) => n.nutrient.id !== 1003);
    expect(normalizeFood(raw)).toBeNull();
    expect(normalizeFood(null)).toBeNull();
    expect(normalizeFood({ fdcId: 1, description: "x" })).toBeNull();
  });

  it("weighs a food with no portion by its 100 g basis", () => {
    const raw = clone(foodSrLegacy);
    raw.foodPortions = [];
    expect(normalizeFood(raw)).toMatchObject({ servingG: 100, servings: [] });
  });
});

describe("FDC's capitals", () => {
  it("read in sentence case for a name and title case for a brand", () => {
    expect(sentenceCase("GREEK YOGURT")).toBe("Greek yogurt");
    expect(sentenceCase("Yogurt, Greek, plain")).toBe("Yogurt, Greek, plain");
    expect(titleCase("TRADER JOE'S")).toBe("Trader Joe's");
    expect(titleCase("FRESH & EASY")).toBe("Fresh & Easy");
    expect(titleCase("Chobani, Inc.")).toBe("Chobani, Inc.");
  });
});
