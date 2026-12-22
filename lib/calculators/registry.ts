import {
  bmiConfig,
  bodyfat,
  ffmiConfig,
  idealweight,
  leanmass,
  whtr,
} from "./configs/body";
import { heartrate, water } from "./configs/cardio";
import {
  calsburned,
  deficit,
  macrosConfig,
  protein,
  tdeeConfig,
} from "./configs/energy";
import { onerm, plates, wilks } from "./configs/strength";
import { lbkgConfig, unitsConfig } from "./configs/units";
import type { CalcConfig, CalcId } from "./types";

/** The "Popular" mark: one list, `popular.ts`, which the site menu reads too. */
export { isPopularCalc } from "./popular";

export const CALCULATORS: Record<CalcId, CalcConfig> = {
  onerm,
  tdee: tdeeConfig,
  macros: macrosConfig,
  bodyfat,
  bmi: bmiConfig,
  ffmi: ffmiConfig,
  water,
  plates,
  idealweight,
  deficit,
  protein,
  leanmass,
  heartrate,
  whtr,
  wilks,
  calsburned,
  lbkg: lbkgConfig,
  units: unitsConfig,
};
