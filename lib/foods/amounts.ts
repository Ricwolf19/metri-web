import type { LabelExtras, Per100 } from "./types";

/**
 * The app's math for an amount of a food, ported line for line (app
 * `src/features/nutrition/diary.ts` `scale`, `amounts.ts`, `food-log.ts`): change
 * one, change both, or the web and the app quote different numbers for the
 * same plate. Pure and client-safe: no catalogue in here.
 */

/** An amount as the app stores it: to the tenth of a gram. */
export const tenth = (n: number): number => Math.round(n * 10) / 10;

/** Two weights the same at the tenth of a gram every amount is stored to. */
export const sameWeight = (a: number, b: number): boolean =>
  Math.abs(a - b) < 0.05;

/** What an amount holds: kcal whole, the macros to 0.1 g (app `scale`). */
export const scale = (per100: Per100, grams: number): Per100 => {
  const k = Math.max(0, grams) / 100;
  return {
    kcal: Math.round(per100.kcal * k),
    proteinG: tenth(per100.proteinG * k),
    carbsG: tenth(per100.carbsG * k),
    fatG: tenth(per100.fatG * k),
    fiberG: tenth(per100.fiberG * k),
  };
};

/** The label's extras for an amount: sugars and saturated fat to 0.1 g,
 * sodium to the mg; unknown stays null, never 0 (app `scaleExtras`). */
export const scaleExtras = (
  per100: LabelExtras,
  grams: number,
): LabelExtras => {
  const k = Math.max(0, grams) / 100;
  const at = (v: number | null, round: (n: number) => number) =>
    v == null ? null : round(v * k);
  return {
    sugarsG: at(per100.sugarsG, tenth),
    satFatG: at(per100.satFatG, tenth),
    sodiumMg: at(per100.sodiumMg, Math.round),
  };
};

/** Energy as a label prints it beside the calories: kJ, 4.184 to the kcal. */
export const kilojoules = (kcal: number): number => Math.round(kcal * 4.184);

/** Where the calories come from: protein and carbs 4 kcal a gram, fat 9. */
export const energySplit = (
  per100: Pick<Per100, "proteinG" | "carbsG" | "fatG">,
) => ({
  protein: per100.proteinG * 4,
  carbs: per100.carbsG * 4,
  fat: per100.fatG * 9,
});

/** The split as whole percentages of the three (0 each when there are none). */
export const energyShares = (
  per100: Pick<Per100, "proteinG" | "carbsG" | "fatG">,
) => {
  const s = energySplit(per100);
  const total = s.protein + s.carbs + s.fat;
  const pct = (v: number) => (total > 0 ? Math.round((v / total) * 100) : 0);
  return { protein: pct(s.protein), carbs: pct(s.carbs), fat: pct(s.fat) };
};

/** `unitG` of an amount counted in grams. */
export const GRAM_UNIT = 1;

/** A weight that is the gram can't name a unit of its own (app `countsApart`). */
const countsApart = (g: number): boolean => g > 0 && !sameWeight(g, GRAM_UNIT);

/** A household portion, its description already in the page's language. */
export type PortionLabel = { grams: number; label: string };

/** One way to count an amount (app `UnitChoice`), known by its weight. */
export type UnitChoice =
  | { kind: "grams"; unitG: number }
  | { kind: "serving"; unitG: number }
  | { kind: "portion"; unitG: number; label: string };

/**
 * The units an amount can be counted in, as the app's food detail lists them:
 * the serving (unless a portion weighs as much), every portion, then grams;
 * each weight once (app `unitChoices`).
 */
export const unitChoices = (
  servingG: number,
  portionLabels: readonly PortionLabel[],
): UnitChoice[] => {
  const portions = portionLabels.filter((p) => countsApart(p.grams));
  const out: UnitChoice[] = [];
  if (
    countsApart(servingG) &&
    !portions.some((p) => sameWeight(p.grams, servingG))
  ) {
    out.push({ kind: "serving", unitG: servingG });
  }
  for (const p of portions)
    out.push({ kind: "portion", unitG: p.grams, label: p.label });
  out.push({ kind: "grams", unitG: GRAM_UNIT });
  return out;
};

/** How many of a unit an amount is, to two decimals; grams stay as they are. */
export const countIn = (grams: number, unitG: number): number =>
  sameWeight(unitG, GRAM_UNIT)
    ? grams
    : Math.round((grams / unitG) * 100) / 100;

/** An amount a chip offers (app `Serving`): the serving, a portion, or grams. */
export type Serving = { grams: number; named: boolean; label?: string };

/** How many household portions the chips show (app `ROW_PORTIONS`). */
const ROW_PORTIONS = 4;

/**
 * The chips over the label, as the app's food card offers them: the food's
 * serving, its first household portions, and 100 g, each amount once, named as
 * a portion when one weighs that much (app `servingsFor`, no last amount).
 */
export const servingsFor = (
  servingG: number,
  portions: readonly PortionLabel[] = [],
): Serving[] => {
  const named = servingG > 0 && servingG !== 100 ? tenth(servingG) : null;
  const shown = portions.slice(0, ROW_PORTIONS);
  const out: Serving[] = [];
  for (const raw of [servingG, ...shown.map((p) => p.grams), 100]) {
    if (!Number.isFinite(raw) || raw <= 0) continue;
    const grams = tenth(raw);
    if (out.some((s) => s.grams === grams)) continue;
    const label = portions.find((p) => tenth(p.grams) === grams)?.label;
    out.push(
      label ? { grams, named: true, label } : { grams, named: grams === named },
    );
  }
  return out;
};

/**
 * A name as the app's rows show it: the food, and its variant after the first
 * comma ("White rice, raw" → "White rice" + "raw"); one without stays whole
 * (app `foodTitle`).
 */
export const foodTitle = (
  name: string,
): { name: string; variant: string | null } => {
  const at = name.indexOf(",");
  const head = at > 0 ? name.slice(0, at).trim() : "";
  const tail = at > 0 ? name.slice(at + 1).trim() : "";
  return head && tail ? { name: head, variant: tail } : { name, variant: null };
};

/** An amount: a count of a unit that weighs `unitG` (1 for grams). */
export type Amount = { count: number; unitG: number };

/** The grams an amount means, to a tenth (app `gramsFor`); null when it is none. */
export const gramsOf = (amount: Amount): number | null => {
  const { count, unitG } = amount;
  if (!Number.isFinite(count) || count <= 0 || !(unitG > 0)) return null;
  const grams = tenth(count * unitG);
  return grams > 0 ? grams : null;
};

/** Past this, an amount is a typo, not a meal (the app's import limit). */
export const MAX_GRAMS = 10_000;
