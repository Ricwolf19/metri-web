import { describe, expect, it } from "vitest";

import { createT } from "@/lib/i18n/config";

import { amountText, servingText, unitLabel } from "./amount-text";
import { amountSearch, defaultAmount, readAmount } from "./amount-url";
import {
  energyShares,
  foodTitle,
  gramsOf,
  kilojoules,
  scale,
  scaleExtras,
  servingsFor,
  unitChoices,
} from "./amounts";

const en = createT("en");
const es = createT("es");

// White rice, cooked (SR Legacy): its serving and two portions.
const RICE = {
  per100: { kcal: 130, proteinG: 2.7, carbsG: 28.2, fatG: 0.3, fiberG: 0.4 },
  servingG: 158,
  portions: [
    { grams: 158, label: "1 cup" },
    { grams: 163, label: "1 cup, cooked" },
  ],
};
const choices = unitChoices(RICE.servingG, RICE.portions);

describe("the app's amount math", () => {
  it("scales kcal whole and the macros to 0.1 g", () => {
    expect(scale(RICE.per100, 158)).toEqual({
      kcal: 205,
      proteinG: 4.3,
      carbsG: 44.6,
      fatG: 0.5,
      fiberG: 0.6,
    });
    expect(scale(RICE.per100, -5).kcal).toBe(0);
  });

  it("keeps an unknown extra unknown, never 0", () => {
    expect(
      scaleExtras({ sugarsG: 0.1, satFatG: null, sodiumMg: 1 }, 316),
    ).toEqual({ sugarsG: 0.3, satFatG: null, sodiumMg: 3 });
  });

  it("prints kJ at 4.184 to the kcal", () => {
    expect(kilojoules(205)).toBe(858);
  });

  it("splits the energy 4/4/9", () => {
    expect(energyShares({ proteinG: 10, carbsG: 10, fatG: 0 })).toEqual({
      protein: 50,
      carbs: 50,
      fat: 0,
    });
  });

  it("lists the units by weight: no serving a portion weighs, grams last", () => {
    expect(choices.map((c) => [c.kind, c.unitG])).toEqual([
      ["portion", 158],
      ["portion", 163],
      ["grams", 1],
    ]);
    expect(unitChoices(30, []).map((c) => c.kind)).toEqual([
      "serving",
      "grams",
    ]);
    // A unit that weighs a gram is the gram.
    expect(unitChoices(1, [{ grams: 1, label: "1 nut" }])).toHaveLength(1);
  });

  it("offers the app's chips: serving, portions, 100 g, each weight once", () => {
    expect(servingsFor(RICE.servingG, RICE.portions)).toEqual([
      { grams: 158, named: true, label: "1 cup" },
      { grams: 163, named: true, label: "1 cup, cooked" },
      { grams: 100, named: false },
    ]);
    expect(servingsFor(100, [])).toEqual([{ grams: 100, named: false }]);
  });

  it("splits a name into the food and its variant", () => {
    expect(foodTitle("White rice, raw")).toEqual({
      name: "White rice",
      variant: "raw",
    });
    expect(foodTitle("Egg")).toEqual({ name: "Egg", variant: null });
  });
});

describe("the amount's words", () => {
  it("reads as the app writes it", () => {
    expect(amountText({ count: 1, unitG: 158 }, choices, en, "en")).toBe(
      "1 cup (158 g)",
    );
    expect(amountText({ count: 2, unitG: 158 }, choices, en, "en")).toBe(
      "2 × 1 cup (316 g)",
    );
    expect(amountText({ count: 150, unitG: 1 }, choices, en, "en")).toBe(
      "150 g",
    );
    const serving = unitChoices(150, []);
    expect(amountText({ count: 2, unitG: 150 }, serving, es, "es")).toBe(
      "2 porciones (300 g)",
    );
    expect(unitLabel(serving[0], en, "en")).toBe("Servings (150 g)");
    expect(unitLabel(serving[1], es, "es")).toBe("Gramos");
    expect(servingText({ grams: 150, named: true }, en, "en")).toBe(
      "1 serving (150 g)",
    );
  });
});

describe("the amount in the URL", () => {
  const get = (qs: string) => {
    const p = new URLSearchParams(qs);
    return (k: string) => p.get(k);
  };

  it("opens on one of the default unit with no params", () => {
    expect(defaultAmount(choices)).toEqual({ count: 1, unitG: 158 });
    expect(readAmount(get(""), choices)).toEqual({ count: 1, unitG: 158 });
    expect(amountSearch({ count: 1, unitG: 158 }, choices)).toBe("");
    expect(defaultAmount(unitChoices(1, []))).toEqual({ count: 100, unitG: 1 });
  });

  it("round-trips grams and counts of a unit", () => {
    for (const amount of [
      { count: 150, unitG: 1 },
      { count: 2, unitG: 158 },
      { count: 1.5, unitG: 163 },
    ]) {
      const qs = amountSearch(amount, choices);
      expect(readAmount(get(qs), choices)).toEqual(amount);
    }
    expect(amountSearch({ count: 2, unitG: 158 }, choices)).toBe("n=2&u=158");
    expect(amountSearch({ count: 150, unitG: 1 }, choices)).toBe("g=150");
  });

  it("reads a unit the food doesn't list as grams of that weight, and ignores junk", () => {
    expect(readAmount(get("n=2&u=50"), choices)).toEqual({
      count: 100,
      unitG: 1,
    });
    expect(readAmount(get("g=abc"), choices)).toEqual({ count: 1, unitG: 158 });
    expect(readAmount(get("g=0"), choices)).toEqual({ count: 1, unitG: 158 });
    expect(readAmount(get("g=99999"), choices)).toEqual({
      count: 1,
      unitG: 158,
    });
    expect(readAmount(get("n=3"), choices)).toEqual({ count: 3, unitG: 158 });
    expect(gramsOf({ count: 3, unitG: 158 })).toBe(474);
  });
});
