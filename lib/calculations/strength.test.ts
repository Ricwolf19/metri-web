import { describe, expect, it } from "vitest";

import { dotsScore, PLATE_SETS, plateLoad } from "./strength";

describe("plateLoad", () => {
  it("fills a side greedily with the default kg rack", () => {
    expect(plateLoad(100)).toEqual({
      perSide: 40,
      plates: [
        { plate: 25, count: 1 },
        { plate: 15, count: 1 },
      ],
      remainder: 0,
    });
  });

  it("loads an lb rack in lb: 225 on a 45 bar is two 45s a side", () => {
    expect(plateLoad(225, 45, PLATE_SETS.lb)).toEqual({
      perSide: 90,
      plates: [{ plate: 45, count: 2 }],
      remainder: 0,
    });
  });

  it("reports what no plate on the rack can cover", () => {
    expect(plateLoad(21).remainder).toBe(0.5);
    expect(plateLoad(21, 20, PLATE_SETS.kg).remainder).toBe(0);
  });
});

describe("dotsScore", () => {
  it("holds a body weight at the ends of what the formula covers", () => {
    // Women 40-150 kg, men 40-210 kg: past them the curve turns, and a heavier
    // lifter scored higher for the same total.
    expect(dotsScore("female", 200, 500)).toBe(dotsScore("female", 150, 500));
    expect(dotsScore("male", 250, 900)).toBe(dotsScore("male", 210, 900));
    expect(dotsScore("female", 32, 150)).toBe(dotsScore("female", 40, 150));
    expect(dotsScore("male", 35, 200)).toBe(dotsScore("male", 40, 200));
  });

  it("still tells body weights inside them apart", () => {
    expect(dotsScore("female", 100, 500)).toBeGreaterThan(
      dotsScore("female", 149, 500),
    );
    expect(dotsScore("male", 160, 900)).toBeGreaterThan(
      dotsScore("male", 209, 900),
    );
  });
});
