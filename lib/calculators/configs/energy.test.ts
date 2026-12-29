import { describe, expect, it } from "vitest";

import { KG_PER_LB } from "@/lib/calculations";

import { deficit, tdeeConfig } from "./energy";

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

describe("the calorie deficit calculator's note", () => {
  const note = (current: number, goal: number, rate: number) =>
    deficit.compute({ current, goal, rate })?.noteKey;

  it("warns above 1 % of body weight a week, for a light person first", () => {
    // 1 kg a week is 1.8 % of 55 kg and 0.9 % of 110 kg.
    expect(note(55, 50, 1)).toBe("calc.deficit.fast");
    expect(note(110, 90, 1)).toBe("calc.deficit.lose");
  });

  it("says nothing at 1 % exactly", () => {
    for (const weight of [70, 90, 110])
      expect(note(weight, 60, weight / 100), `${weight} kg`).toBe(
        "calc.deficit.lose",
      );
    // 1.5 lb a week at 150 lb, as the page holds it in kg.
    expect(note(150 * KG_PER_LB, 60, 1.5 * KG_PER_LB)).toBe(
      "calc.deficit.lose",
    );
  });

  it("never warns about a gain", () => {
    expect(note(55, 60, 1)).toBe("calc.deficit.gain");
  });
});
