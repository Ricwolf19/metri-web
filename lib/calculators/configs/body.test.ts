import { describe, expect, it } from "vitest";

import { readState } from "../share";
import { ffmiConfig } from "./body";

/** A body whose raw FFMI is `raw`: at 200 cm and 50 % fat it is weight ÷ 8. */
const withRaw = (sex: "male" | "female", raw: number) =>
  ffmiConfig.compute({ sex, weight: raw * 8, height: 200, bodyFat: 50 });

describe("the FFMI calculator", () => {
  it("grades a woman on her raw FFMI", () => {
    // 68 kg at 32 % is 46.24 kg fat-free, over 1.70² (2.89): 16. The men's height
    // adjustment would read 16.6, a range higher.
    const result = ffmiConfig.compute({
      sex: "female",
      weight: 68,
      height: 170,
      bodyFat: 32,
    });
    expect(result?.primaryLabelKey).toBe("calc.result.ffmiRaw");
    expect(result?.primaryValue).toBe("16");
    expect(result?.noteKey).toBe("calc.ffmi.average");
  });

  it.each([
    [14.9, "calc.ffmi.below"],
    [15, "calc.ffmi.average"],
    [16.5, "calc.ffmi.aboveAverage"],
    [18, "calc.ffmi.excellent"],
    [19, "calc.ffmi.superior"],
    [23.9, "calc.ffmi.superior"],
    [24, "calc.ffmi.rare"],
  ])("puts a woman's %s in %s", (raw, note) => {
    expect(withRaw("female", raw)?.noteKey).toBe(note);
  });

  it("draws a woman's scale on her own ranges", () => {
    const chart = withRaw("female", 16)?.chart;
    if (chart?.kind !== "scale") throw new Error("FFMI drew no scale");
    expect([chart.min, chart.max, chart.value]).toEqual([13, 28, 16]);
    expect(chart.segments.map((s) => s.upto)).toEqual([
      15, 16.5, 18, 19, 24, 28,
    ]);
  });

  it("reads a man, and a link from before the sex field, as it always did", () => {
    // 80 kg at 15 % is 68 kg fat-free, over 1.80² (3.24): 21, above average.
    const params = new URLSearchParams("weight=80&height=180&bodyFat=15");
    const { a } = readState(ffmiConfig, (key) => params.get(key));
    const result = ffmiConfig.compute(a);
    expect(result).toMatchObject({
      primaryLabelKey: "calc.result.ffmi",
      primaryValue: "21",
      noteKey: "calc.ffmi.aboveAverage",
      rows: [{ labelKey: "calc.result.ffmiRaw", value: "21" }],
      chart: { min: 16, max: 30 },
    });
    const chart = result?.chart;
    expect(
      chart?.kind === "scale" && chart.segments.map((s) => s.upto),
    ).toEqual([18, 20, 22, 23, 26, 30]);
    // A run kept before the field existed holds no sex at all.
    expect(
      ffmiConfig.compute({ weight: 80, height: 180, bodyFat: 15 }),
    ).toEqual(result);
  });
});
