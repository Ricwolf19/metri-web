/**
 * The catalogue's types, as the app declares them (app `src/features/nutrition/foods.ts` and
 * `catalog.ts`). The copied data files (`lib/foods/data`, `scripts/sync-foods.ts`) import their
 * types from here instead of the app's modules; keep these in step with the app's.
 */

/** The app's language codes (app `@/lib/storage`'s `LocaleCode`). */
export type LocaleCode = "en" | "es";

/** The shelf a food sits on (app `FoodCategory`). */
export type FoodCategory =
  | "grains"
  | "protein"
  | "dairy"
  | "legumes"
  | "fruit"
  | "vegetables"
  | "fats"
  | "other";

/** Nutrients per 100 g, the one unit every food is stored in. */
export type Per100 = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
};

/** What a label adds to `Per100` when USDA has it, per 100 g. Null is unknown, never 0. */
export type LabelExtras = {
  sugarsG: number | null;
  satFatG: number | null;
  sodiumMg: number | null;
};

/** A household measure: USDA's English description ("1 cup") and its weight. */
export type Portion = { grams: number; text: string };

/** A shipped food. `id` is a stored format (`rice-white-raw`, `fndds-<code>`): never rename one. */
export type CatalogFood = Per100 &
  LabelExtras & {
    id: string;
    fdcId: number;
    en: string;
    es: string;
    category: FoodCategory;
    servingG: number;
    /** Household portions, lightest first; empty when USDA lists none the app can write. */
    portions: readonly Portion[];
  };

/** One FNDDS food as the app's build writes it (app `catalog.ts`). */
export type FnddsRow = [
  code: number,
  fdcId: number,
  en: string,
  es: string,
  category: FoodCategory,
  kcal: number,
  proteinG: number,
  carbsG: number,
  fatG: number,
  fiberG: number,
  sugarsG: number | null,
  satFatG: number | null,
  sodiumMg: number | null,
  servingG: number,
  portions: [grams: number, text: string][],
];
