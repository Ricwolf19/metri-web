import { describe, expect, it } from "vitest";

import { createT } from "@/lib/i18n/config";

import { type CopyFood, toJson, toMarkdown, toText } from "./copy";

const en = createT("en");
const es = createT("es");

const RICE: CopyFood = {
  name: "White rice, cooked",
  amountText: "1 cup (158 g)",
  grams: 158,
  per100: {
    kcal: 130,
    proteinG: 2.7,
    carbsG: 28.2,
    fatG: 0.3,
    fiberG: 0.4,
    sugarsG: 0.1,
    satFatG: null,
    sodiumMg: 1,
  },
  source: "USDA FoodData Central (SR Legacy)",
  sourceRecord: "FDC ID 169757",
  url: "https://metrifitness.com/foods/rice-white-cooked?n=1&u=158",
};

describe("copy nutrition", () => {
  it("writes a Markdown table for an AI, every nutrient, unknown never 0", () => {
    const md = toMarkdown(RICE, en, "en");
    expect(md).toBe(
      [
        "## White rice, cooked: 1 cup (158 g)",
        "",
        "| Nutrient | Per 1 cup (158 g) | Per 100 g |",
        "| --- | --- | --- |",
        "| Energy | 205 kcal (858 kJ) | 130 kcal (544 kJ) |",
        "| Protein | 4.3 g | 2.7 g |",
        "| Carbohydrates | 44.6 g | 28.2 g |",
        "| Fiber | 0.6 g | 0.4 g |",
        "| Sugars | 0.2 g | 0.1 g |",
        "| Fat | 0.5 g | 0.3 g |",
        "| Saturated fat | unknown | unknown |",
        "| Sodium | 2 mg | 1 mg |",
        "",
        "Values are for the raw weight unless the name says cooked.",
        "Source: USDA FoodData Central (SR Legacy), FDC ID 169757",
        "Page: https://metrifitness.com/foods/rice-white-cooked?n=1&u=158",
      ].join("\n"),
    );
  });

  it("writes one line per nutrient in the page's language", () => {
    const text = toText({ ...RICE, name: "Arroz blanco, cocido" }, es, "es");
    expect(text).toContain("Proteína: 4.3 g · 2.7 g por 100 g");
    expect(text).toContain(
      "Grasa saturada: desconocido · desconocido por 100 g",
    );
    expect(text.split("\n")).toHaveLength(11);
  });

  it("writes the app's foods file, leaving an unknown fiber out", () => {
    expect(JSON.parse(toJson(RICE))).toEqual({
      metri: "foods",
      version: 1,
      foods: [
        {
          name: "White rice, cooked",
          serving_g: 158,
          kcal_100g: 130,
          protein_100g: 2.7,
          carbs_100g: 28.2,
          fat_100g: 0.3,
          fiber_100g: 0.4,
        },
      ],
    });
    const noFiber = JSON.parse(
      toJson({ ...RICE, per100: { ...RICE.per100, fiberG: null } }),
    );
    expect(noFiber.foods[0]).not.toHaveProperty("fiber_100g");
  });

  it("leaves a partial label's unknown macros unknown, and out of the JSON", () => {
    const salsa: CopyFood = {
      name: "Salsa de Chile Morita",
      amountText: "100 g",
      grams: 100,
      per100: {
        kcal: 520,
        proteinG: null,
        carbsG: 11.1,
        fatG: 0.5,
        fiberG: 1,
        sugarsG: 9.5,
        satFatG: 0,
        sodiumMg: 663,
      },
      source: "Open Food Facts (ODbL)",
      sourceRecord: "0005604060382",
    };
    expect(toMarkdown(salsa, en, "en")).toContain(
      "| Protein | unknown | unknown |",
    );
    const food = JSON.parse(toJson(salsa)).foods[0];
    expect(food).not.toHaveProperty("protein_100g");
    expect(food.carbs_100g).toBe(11.1);
  });
});
