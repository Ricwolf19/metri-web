import { describe, expect, it } from "vitest";

import { foldRows } from "./readout";
import { CALCULATORS } from "./registry";
import { readValues } from "./share";

/** A calculator's result at its defaults. */
const atDefaults = (id: "tdee" | "onerm" | "bmi" | "protein") => {
  const config = CALCULATORS[id];
  const result = config.compute(readValues(config, () => null));
  if (!result) throw new Error(`${id} computed nothing`);
  return result;
};

const barLabels = (folded: ReturnType<typeof foldRows>) =>
  folded.chart?.kind === "bars"
    ? folded.chart.bars.map((b) => b.labelKey ?? b.label)
    : [];

describe("the readout says each number once", () => {
  it("folds TDEE's BMR, cut and bulk rows into their bars", () => {
    const folded = foldRows(atDefaults("tdee"));
    expect(folded.rows).toEqual([]);
    expect(barLabels(folded)).toEqual([
      "calc.result.bmr",
      "calc.result.cut",
      "calc.goal.maintain",
      "calc.result.bulk",
    ]);
  });

  it("names 1RM's bars by their rows, the max keeping its own", () => {
    const result = atDefaults("onerm");
    const folded = foldRows(result);
    expect(folded.rows).toEqual([]);
    expect(barLabels(folded)).toEqual([
      "100%",
      ...(result.rows ?? []).map((r) => r.label),
    ]);
  });

  it("keeps the rows a chart doesn't show", () => {
    for (const id of ["bmi", "protein"] as const) {
      const result = atDefaults(id);
      expect(foldRows(result).rows).toEqual(result.rows);
    }
  });

  it("leaves the result it reads untouched", () => {
    const result = atDefaults("tdee");
    const before = structuredClone(result);
    foldRows(result);
    expect(result).toEqual(before);
  });
});
