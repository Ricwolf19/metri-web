import type { POPULAR_CALC_IDS } from "@/lib/calculators/popular";

/**
 * The landing's live calculators, in tab order: popular ones
 * (`POPULAR_CALC_IDS`) that have a live config. Ids only; `LIVE_CALCS`
 * (`live-calcs.ts`) gives each its fields and quick values, in this order
 * (`live-calcs.test.ts`).
 */
export const LIVE_CALC_IDS = [
  "tdee",
  "protein",
  "bmi",
  "onerm",
] as const satisfies readonly (typeof POPULAR_CALC_IDS)[number][];
