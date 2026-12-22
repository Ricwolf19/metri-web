import type { CalcId } from "./types";

/**
 * The most used calculators, the one list behind every "Popular" mark: the
 * site menu's stars, the tools index and a calculator page's badge. Ids only,
 * so the header can read it without shipping the calculator registry. The
 * landing's live calculators (`LIVE_CALC_IDS`) are a few of these, the ones
 * with a live config. Ideal weight left it on the owner's call (2026-12-21).
 */
export const POPULAR_CALC_IDS = [
  "tdee",
  "protein",
  "bmi",
  "onerm",
  "macros",
  "bodyfat",
] as const satisfies readonly CalcId[];

const POPULAR: ReadonlySet<CalcId> = new Set(POPULAR_CALC_IDS);

export const isPopularCalc = (id: CalcId): boolean => POPULAR.has(id);
