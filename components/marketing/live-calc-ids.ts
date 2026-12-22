import type { CalcRouteId } from "@/lib/i18n/routes";

/**
 * The landing's live calculators, the most used ones, in tab order. Ids only,
 * so the site menu can mark them popular without shipping the calculator
 * registry to every page; `LIVE_CALCS` (`live-calcs.ts`) gives each its
 * fields and quick values, in this order (`live-calcs.test.ts`).
 */
export const LIVE_CALC_IDS = [
  "tdee",
  "protein",
  "bmi",
  "onerm",
  "idealweight",
] as const satisfies readonly CalcRouteId[];
