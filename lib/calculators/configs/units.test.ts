import { describe, expect, it } from "vitest";

import { unitsConfig } from "./units";

describe("the unit converter", () => {
  const run = (value: number, from: string, to: string) =>
    unitsConfig.compute({ value, from, to });

  it("lists the amount in every other unit of the target's kind", () => {
    const result = run(100, "g", "oz");
    expect(result?.primaryValue).toBe("3.53");
    expect(result?.primaryUnit).toBe("oz");
    expect(result?.rows?.map((row) => row.labelKey)).toEqual([
      "calc.unit.kg",
      "calc.unit.g",
      "calc.unit.lb",
    ]);
    expect(result?.noteKey).toBeUndefined();
  });

  it("keeps small amounts readable", () => {
    expect(run(1, "tsp", "l")?.primaryValue).toBe("0.00493");
    // A typed 0.0001 tsp is still an amount, never "0".
    expect(run(0.0001, "tsp", "l")?.primaryValue).toBe("0.000000493");
  });

  it("says when it reads an amount as water", () => {
    expect(run(1, "cup", "g")?.noteKey).toBe("calc.unit.asWater");
  });

  it("refuses a unit or an amount a shared link made up", () => {
    expect(run(1, "toString", "g")).toBeNull();
    expect(run(1, "stone", "kg")).toBeNull();
    expect(run(Number.POSITIVE_INFINITY, "kg", "g")).toBeNull();
  });
});
