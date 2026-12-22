import { describe, expect, it } from "vitest";

import { searchFoods } from "./search";

const FOODS = [
  { id: "egg", en: "Egg, whole, raw", es: "Huevo entero, crudo" },
  { id: "rice-es", en: "Spanish rice", es: "Arroz a la mexicana" },
  { id: "bread", en: "Bread, white", es: "Pan blanco" },
  { id: "avocado", en: "Avocado", es: "Aguacate" },
  { id: "tonic", en: "Water, tonic", es: "Agua tónica" },
  { id: "water", en: "Water", es: "Agua" },
  { id: "tamal", en: "Tamal", es: "Tamal" },
  { id: "plantain", en: "Plantain", es: "Plátano macho" },
];
const list = (locale: "en" | "es") =>
  FOODS.map((f) => ({
    id: f.id,
    name: locale === "es" ? f.es : f.en,
    alt: locale === "es" ? f.en : f.es,
  }));
const ids = (locale: "en" | "es", q: string) =>
  searchFoods(list(locale), q).map((f) => f.id);

/** The ranking is the app's: `catalog.test.ts`-style cases, and a full
 * comparison against the app's `searchFoods` was run over the catalogue. */
describe("the food search", () => {
  it("puts the exact name, then whole-word starts, then longer words", () => {
    expect(ids("es", "agua")).toEqual(["water", "tonic", "avocado"]);
  });

  it("folds accents and plurals", () => {
    expect(ids("es", "platano")).toEqual(["plantain"]);
    expect(ids("es", "huevos")).toEqual(["egg"]);
    expect(ids("en", "tamales")).toEqual(["tamal"]);
  });

  it("answers by the other language's name, by whole words only", () => {
    expect(ids("es", "egg")).toEqual(["egg"]);
    // In Spanish, "pan" is bread, and "Spanish rice" holds no word starting with it.
    expect(ids("es", "pan")).toEqual(["bread"]);
  });

  it("finds nothing for a blank query", () => {
    expect(ids("en", "  ")).toEqual([]);
  });
});
