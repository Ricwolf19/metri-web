import { describe, expect, it } from "vitest";

import { tdeeConfig } from "./energy";

// The TDEE calculator's cut and bulk rows start 10 % under and over maintenance, the
// TDEE guide's starting point: a fixed −500 kcal was a 20 % deficit on a light lifter's budget.
describe("the TDEE calculator's phase rows", () => {
  const rows = (weight: number) => {
    const result = tdeeConfig.compute({
      formula: "mifflin",
      sex: "male",
      weight,
      height: 164,
      age: 22,
      activity: "moderate",
      bodyFat: 19.3,
    });
    if (!result) throw new Error("TDEE computed nothing");
    const value = (key: string) =>
      result.rows?.find((r) => r.labelKey === key)?.value;
    return {
      tdee: result.primaryValue,
      cut: value("calc.result.cut"),
      bulk: value("calc.result.bulk"),
    };
  };

  it("starts a cut at −10 % and a bulk at +10 % of maintenance", () => {
    // 65 kg, 164 cm, 22, moderate: Mifflin × 1.55 = 2,434; ×0.9 and ×1.1, rounded.
    expect(rows(65)).toEqual({
      tdee: "2,434",
      cut: "2,191 kcal",
      bulk: "2,677 kcal",
    });
  });
});
