import type { LIVE_CALC_IDS } from "@/components/marketing/live-calc-ids";
import { CALCULATORS } from "@/lib/calculators/registry";
import { readValues } from "@/lib/calculators/share";
import type { CalcConfig, CalcValues } from "@/lib/calculators/types";

/**
 * The landing's live calculator: the most used calculators, each with the
 * fields worth a tap on a first visit and quick values for its numbers (base
 * units, kg and cm). A field left out keeps the calculator's own default, and
 * the full page, which a link opens with these numbers, has it. Quick values
 * live here, not in the configs, which the app mirrors field for field. The
 * ids, in this order, are `LIVE_CALC_IDS`, which the site menu reads.
 */
export const LIVE_CALCS = [
  {
    id: "tdee",
    fields: ["sex", "age", "height", "weight", "activity"],
    quick: {
      age: [20, 30, 40, 50],
      height: [160, 170, 180, 190],
      weight: [60, 70, 80, 90, 100],
    },
  },
  {
    id: "protein",
    fields: ["weight", "goal"],
    quick: { weight: [60, 70, 80, 90, 100] },
  },
  {
    id: "bmi",
    fields: ["height", "weight"],
    quick: {
      height: [160, 170, 180, 190],
      weight: [60, 70, 80, 90, 100],
    },
  },
  {
    id: "onerm",
    fields: ["weight", "reps"],
    quick: { weight: [60, 80, 100, 120, 140], reps: [1, 3, 5, 8, 10] },
  },
  {
    id: "idealweight",
    fields: ["sex", "height"],
    quick: { height: [155, 165, 175, 185, 195] },
  },
] as const satisfies readonly {
  id: (typeof LIVE_CALC_IDS)[number];
  fields: readonly string[];
  quick: Readonly<Record<string, readonly number[]>>;
}[];

export type LiveCalcId = (typeof LIVE_CALCS)[number]["id"];

type LiveCalc = (typeof LIVE_CALCS)[number];

/** The calculator as the landing draws it: only its picked fields, each
 * number with its quick values. Its `compute` is the calculator's own. */
const liveConfig = ({ id, fields, quick }: LiveCalc): CalcConfig => {
  const config = CALCULATORS[id];
  const picked: readonly string[] = fields;
  const values: Readonly<Record<string, readonly number[]>> = quick;
  return {
    ...config,
    fields: config.fields
      .filter((f) => picked.includes(f.name))
      .map((f) =>
        f.kind === "number" && values[f.name]
          ? { ...f, presets: [...values[f.name]] }
          : f,
      ),
  };
};

export const LIVE_CONFIGS = Object.fromEntries(
  LIVE_CALCS.map((c) => [c.id, liveConfig(c)]),
) as Record<LiveCalcId, CalcConfig>;

/** Every field of each calculator at its default, the left-out ones too. */
export const LIVE_DEFAULTS = Object.fromEntries(
  LIVE_CALCS.map(({ id }) => [id, readValues(CALCULATORS[id], () => null)]),
) as Record<LiveCalcId, CalcValues>;
