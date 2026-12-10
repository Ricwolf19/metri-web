import type { TranslationKey } from "@/lib/i18n/en";
import { CALC_IDS, type CalcRouteId } from "@/lib/i18n/routes";

/**
 * The calculators in three groups, as the site menu lists them. Every
 * calculator sits in exactly one group (`groups.test.ts`), so a new one
 * can't go missing from the menu.
 */
export const CALC_GROUPS: {
  id: "energy" | "body" | "training";
  key: TranslationKey;
  calcs: readonly CalcRouteId[];
}[] = [
  {
    id: "energy",
    key: "nav.group.energy",
    calcs: ["tdee", "macros", "deficit", "protein", "water", "calsburned"],
  },
  {
    id: "body",
    key: "nav.group.body",
    calcs: ["bodyfat", "bmi", "idealweight", "ffmi", "leanmass", "whtr"],
  },
  {
    id: "training",
    key: "nav.group.training",
    calcs: ["onerm", "plates", "wilks", "heartrate", "lbkg", "units"],
  },
];

/** Calculators only this site has: the app's `TOOL_GROUPS` leave them out, so
 * its phone mocks and its docs generator skip them. */
const WEB_ONLY_CALCS = ["units"] as const satisfies readonly CalcRouteId[];

/** A calculator the app has too. */
export type AppCalc = Exclude<CalcRouteId, (typeof WEB_ONLY_CALCS)[number]>;

const isAppCalc = (id: CalcRouteId): id is AppCalc =>
  !(WEB_ONLY_CALCS as readonly CalcRouteId[]).includes(id);

export const APP_CALC_IDS: readonly AppCalc[] = CALC_IDS.filter(isAppCalc);
