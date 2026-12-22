import {
  type Amount,
  GRAM_UNIT,
  MAX_GRAMS,
  type PortionLabel,
  sameWeight,
  type Serving,
  servingsFor,
  tenth,
  type UnitChoice,
  unitChoices,
} from "./amounts";

/**
 * The amount on a food page, in its URL, so a link reproduces it:
 *
 * - no params: one of the food's default unit (its serving, or the household
 *   portion that weighs as much; 100 g for a food whose serving is a gram)
 * - `?g=150`: 150 grams
 * - `?n=2&u=158`: two of the unit that weighs 158 g (`u` is a unit's weight,
 *   as the app stores a unit: `food_logs.unit_g`); `?n=2` alone counts the
 *   default unit
 *
 * The params are short and stable: a shared link keeps working while the
 * labels change language. A `u` the food doesn't list reads as grams of the
 * same weight, so the amount survives.
 */

/**
 * The units a food's amount can take. A packaged product whose label states
 * no serving (`servingG` null) counts only in grams, so it opens at 100 g
 * rather than at a made-up "serving" of 100 g.
 */
export const choicesFor = (
  servingG: number | null,
  portions: readonly PortionLabel[],
): UnitChoice[] => unitChoices(servingG ?? GRAM_UNIT, portions);

/** The chips over the label: a food without a serving offers 100 g. */
export const chipsFor = (
  servingG: number | null,
  portions: readonly PortionLabel[],
): Serving[] => servingsFor(servingG ?? 100, portions);

/** The unit an amount opens in: the first choice that isn't grams. */
export const defaultUnit = (choices: readonly UnitChoice[]): UnitChoice =>
  choices.find((c) => c.kind !== "grams") ?? choices[choices.length - 1];

export const defaultAmount = (choices: readonly UnitChoice[]): Amount => {
  const unit = defaultUnit(choices);
  return unit.kind === "grams"
    ? { count: 100, unitG: GRAM_UNIT }
    : { count: 1, unitG: unit.unitG };
};

/** A positive number with at most two decimals, or null. */
const positive = (raw: string | null | undefined): number | null => {
  if (raw == null || !/^\d+(\.\d+)?$/.test(raw.trim())) return null;
  const n = Math.round(Number(raw) * 100) / 100;
  return n > 0 ? n : null;
};

const withinLimit = (amount: Amount): Amount | null =>
  amount.count * amount.unitG <= MAX_GRAMS ? amount : null;

/** The amount a URL names, else the food's default. */
export const readAmount = (
  get: (key: string) => string | null | undefined,
  choices: readonly UnitChoice[],
): Amount => {
  const fallback = defaultAmount(choices);
  const g = positive(get("g"));
  if (g != null)
    return withinLimit({ count: tenth(g), unitG: GRAM_UNIT }) ?? fallback;
  const n = positive(get("n"));
  if (n == null) return fallback;
  const u = positive(get("u"));
  if (u == null) return withinLimit({ ...fallback, count: n }) ?? fallback;
  const unit = choices.find(
    (c) => c.kind !== "grams" && sameWeight(c.unitG, u),
  );
  if (unit) return withinLimit({ count: n, unitG: unit.unitG }) ?? fallback;
  return withinLimit({ count: tenth(n * u), unitG: GRAM_UNIT }) ?? fallback;
};

/** The query string for an amount ("" for the default, so the plain URL is it). */
export const amountSearch = (
  amount: Amount,
  choices: readonly UnitChoice[],
): string => {
  const fallback = defaultAmount(choices);
  if (
    amount.count === fallback.count &&
    sameWeight(amount.unitG, fallback.unitG)
  )
    return "";
  if (sameWeight(amount.unitG, GRAM_UNIT))
    return new URLSearchParams({ g: String(amount.count) }).toString();
  return new URLSearchParams({
    n: String(amount.count),
    u: String(amount.unitG),
  }).toString();
};
