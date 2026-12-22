import { describe, expect, it } from "vitest";

import appFoodBranded from "./fixtures/app-food-branded.json";
import appFoodFoundation from "./fixtures/app-food-foundation.json";
import appFood from "./fixtures/app-food.json";
import appNotFound from "./fixtures/app-not-found.json";
import appSearchGeneric from "./fixtures/app-search-generic.json";
import appSearch from "./fixtures/app-search.json";

/**
 * The app reads these routes with its own parser (the app repo's
 * `src/features/nutrition/online/`, the reader of `GET /api/foods/*`). Its
 * logic is ported here, line for line, so a change to the shapes that would
 * break the app fails here first: a hit needs an id, a name, a kcal and a
 * serving object; a food needs per-100 energy and the three macros.
 */

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;
const finite = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
const round1 = (n: number): number => Math.round(n * 10) / 10;

const hitOf = (hit: unknown) => {
  if (!isObject(hit)) return null;
  const ref = text(hit.id);
  const name = text(hit.name);
  const kcal = finite(hit.kcal);
  const serving = isObject(hit.serving) ? hit.serving : null;
  if (!ref || !name || kcal == null || kcal < 0 || !serving) return null;
  const grams = finite(serving.grams);
  return {
    ref,
    name: name.slice(0, 120),
    brand: text(hit.brand),
    restaurant: hit.restaurant === true,
    amount: {
      grams: grams != null && grams > 0 ? grams : null,
      text: text(serving.text),
    },
    kcal: Math.round(kcal),
  };
};

const parseSearch = (body: unknown) => {
  const foods = isObject(body) && Array.isArray(body.foods) ? body.foods : [];
  return foods.flatMap((hit) => {
    const food = hitOf(hit);
    return food ? [food] : [];
  });
};

const parseFood = (body: unknown) => {
  const food = isObject(body) && isObject(body.food) ? body.food : null;
  const per = food && isObject(food.per100) ? food.per100 : null;
  if (!per) return null;
  const kcal = finite(per.kcal);
  const proteinG = finite(per.proteinG);
  const carbsG = finite(per.carbsG);
  const fatG = finite(per.fatG);
  if (kcal == null || proteinG == null || carbsG == null || fatG == null)
    return null;
  const per100 = {
    kcal: round1(kcal),
    proteinG: round1(proteinG),
    carbsG: round1(carbsG),
    fatG: round1(fatG),
    fiberG: round1(finite(per.fiberG) ?? 0),
  };
  if (Object.values(per100).some((v) => v < 0)) return null;
  const servingG = food ? finite(food.servingG) : null;
  return {
    per100,
    servingG: servingG != null && servingG > 0 ? servingG : null,
  };
};

describe("the app's reader on the routes' fixtures", () => {
  it("reads every hit of a Branded and a generic search", () => {
    for (const page of [appSearch, appSearchGeneric]) {
      expect(parseSearch(page)).toHaveLength(page.foods.length);
    }
    expect(parseSearch(appSearch)[2]).toEqual({
      ref: "2038865",
      name: "Greek yogurt",
      brand: "Chobani",
      restaurant: false,
      amount: { grams: 150, text: "1 container" },
      kcal: 120,
    });
    expect(parseSearch(appSearchGeneric)[0]?.amount).toEqual({
      grams: 100,
      text: "100 g",
    });
  });

  it("reads each food per 100 g with its serving", () => {
    expect(parseFood(appFood)).toEqual({
      per100: { kcal: 73, proteinG: 10, carbsG: 3.9, fatG: 1.9, fiberG: 0 },
      servingG: 200,
    });
    expect(parseFood(appFoodBranded)?.servingG).toBe(150);
    // An unknown fiber (null on the wire) is the app's 0.
    expect(parseFood(appFoodFoundation)?.per100.fiberG).toBe(0);
  });

  it("reads a 404's body as no food", () => {
    expect(parseFood(appNotFound)).toBeNull();
  });
});
