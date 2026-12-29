import type { Locale, TFunction } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";

import { formatNumber } from "./amount-text";
import { kilojoules, scale, scaleExtras } from "./amounts";

/**
 * "Copy nutrition": a food at an amount as text to paste elsewhere, built
 * here, pure, and copied by `components/foods/CopyNutritionButton.tsx`. Build it
 * inside the click, with nothing awaited first: iOS Safari needs the gesture.
 *
 * - `markdown` (the default, for an AI chat): a heading, a table
 *   Nutrient | Per {amount} | Per 100 g, the source and the page
 * - `text`: one line per nutrient
 * - `json`: the app's own foods file (app `foods-prompt.ts`, `food-import.ts`:
 *   `{"metri":"foods","version":1,"foods":[…]}`), so it pastes into the app's
 *   import; the amount on screen is its `serving_g`
 *
 * A nutrient nobody measured reads "unknown", never 0. The app's importer
 * reads a missing `fiber_100g` as 0, so the JSON leaves an unknown fiber out
 * rather than write that 0 itself; a partial packaged label's unknown macro
 * is left out the same way, never written as 0.
 */

export const COPY_FORMATS = ["markdown", "text", "json"] as const;
export type CopyFormat = (typeof COPY_FORMATS)[number];

/** Per 100 g; null where the source doesn't list it (a packaged food's
 * partial label may lack a macro too). */
export type CopyPer100 = {
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  fiberG: number | null;
  sugarsG: number | null;
  satFatG: number | null;
  sodiumMg: number | null;
};

export type CopyFood = {
  name: string;
  /** The amount in words, "1 cup (158 g)". */
  amountText: string;
  grams: number;
  per100: CopyPer100;
  /** "USDA FoodData Central (SR Legacy)", "USDA FoodData Central (Branded)". */
  source: string;
  /** The source's record ("FDC ID 169756"), when it has one. */
  sourceRecord?: string;
  /** The page that reproduces it, when there is one. */
  url?: string;
};

/** The app's foods file version (app `FOODS_FILE_VERSION`). */
export const FOODS_FILE_VERSION = 1;

type Row = {
  key: TranslationKey;
  unit: "g" | "mg";
  value: (c: CopyPer100) => number | null;
};

const ROWS: Row[] = [
  { key: "foods.protein", unit: "g", value: (c) => c.proteinG },
  { key: "foods.carbs", unit: "g", value: (c) => c.carbsG },
  { key: "foods.fiber", unit: "g", value: (c) => c.fiberG },
  { key: "foods.sugars", unit: "g", value: (c) => c.sugarsG },
  { key: "foods.fat", unit: "g", value: (c) => c.fatG },
  { key: "foods.satFat", unit: "g", value: (c) => c.satFatG },
  { key: "foods.sodium", unit: "mg", value: (c) => c.sodiumMg },
];

/** The amount's values, rounded as the label rounds them. */
export const scaleCopy = (per100: CopyPer100, grams: number): CopyPer100 => {
  const main = scale(
    {
      kcal: per100.kcal,
      proteinG: per100.proteinG ?? 0,
      carbsG: per100.carbsG ?? 0,
      fatG: per100.fatG ?? 0,
      fiberG: per100.fiberG ?? 0,
    },
    grams,
  );
  const known = (v: number | null, n: number) => (v == null ? null : n);
  return {
    kcal: main.kcal,
    proteinG: known(per100.proteinG, main.proteinG),
    carbsG: known(per100.carbsG, main.carbsG),
    fatG: known(per100.fatG, main.fatG),
    fiberG: known(per100.fiberG, main.fiberG),
    ...scaleExtras(per100, grams),
  };
};

const columns = (food: CopyFood) => [
  scaleCopy(food.per100, food.grams),
  scaleCopy(food.per100, 100),
];

const energy = (kcal: number, locale: Locale) =>
  `${formatNumber(kcal, locale, 0)} kcal (${formatNumber(kilojoules(kcal), locale, 0)} kJ)`;

const cell = (
  v: number | null,
  unit: "g" | "mg",
  t: TFunction,
  locale: Locale,
) =>
  v == null
    ? t("foods.copy.unknown")
    : `${formatNumber(v, locale, unit === "mg" ? 0 : 1)} ${unit}`;

const sourceLine = (food: CopyFood, t: TFunction) =>
  `${t("foods.copy.source")}: ${food.source}${food.sourceRecord ? `, ${food.sourceRecord}` : ""}`;

export const toMarkdown = (
  food: CopyFood,
  t: TFunction,
  locale: Locale,
): string => {
  const [amount, per100] = columns(food);
  const lines = [
    `## ${food.name}: ${food.amountText}`,
    "",
    `| ${t("foods.copy.nutrient")} | ${t("foods.copy.per", { amount: food.amountText })} | ${t("foods.copy.per100")} |`,
    "| --- | --- | --- |",
    `| ${t("foods.energy")} | ${energy(amount.kcal, locale)} | ${energy(per100.kcal, locale)} |`,
    ...ROWS.map(
      (row) =>
        `| ${t(row.key)} | ${cell(row.value(amount), row.unit, t, locale)} | ${cell(row.value(per100), row.unit, t, locale)} |`,
    ),
    "",
    t("foods.copy.raw"),
    sourceLine(food, t),
    ...(food.url ? [`${t("foods.copy.page")}: ${food.url}`] : []),
  ];
  return lines.join("\n");
};

export const toText = (
  food: CopyFood,
  t: TFunction,
  locale: Locale,
): string => {
  const [amount, per100] = columns(food);
  const per = t("foods.per100");
  const lines = [
    `${food.name}: ${food.amountText}`,
    `${t("foods.energy")}: ${energy(amount.kcal, locale)} · ${energy(per100.kcal, locale)} ${per}`,
    ...ROWS.map(
      (row) =>
        `${t(row.key)}: ${cell(row.value(amount), row.unit, t, locale)} · ${cell(row.value(per100), row.unit, t, locale)} ${per}`,
    ),
    sourceLine(food, t),
    ...(food.url ? [food.url] : []),
  ];
  return lines.join("\n");
};

/** A field the JSON carries only when the value is known. */
const known = (key: string, v: number | null) =>
  v == null ? {} : { [key]: v };

export const toJson = (food: CopyFood): string =>
  JSON.stringify(
    {
      metri: "foods",
      version: FOODS_FILE_VERSION,
      foods: [
        {
          name: food.name,
          serving_g: food.grams,
          kcal_100g: food.per100.kcal,
          ...known("protein_100g", food.per100.proteinG),
          ...known("carbs_100g", food.per100.carbsG),
          ...known("fat_100g", food.per100.fatG),
          ...known("fiber_100g", food.per100.fiberG),
        },
      ],
    },
    null,
    2,
  );

export const formatCopy = (
  format: CopyFormat,
  food: CopyFood,
  t: TFunction,
  locale: Locale,
): string =>
  format === "json"
    ? toJson(food)
    : format === "text"
      ? toText(food, t, locale)
      : toMarkdown(food, t, locale);
