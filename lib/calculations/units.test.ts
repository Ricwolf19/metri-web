import { describe, expect, it } from "vitest";

import { convertAmount, crossesDimension, kgToLb, lbToKg } from "./units";

describe("convertAmount", () => {
  it("uses the legal definitions", () => {
    expect(convertAmount(1, "lb", "g")).toBeCloseTo(453.59237, 9);
    expect(convertAmount(16, "oz", "lb")).toBeCloseTo(1, 12);
    expect(convertAmount(1, "cup", "ml")).toBeCloseTo(236.5882365, 9);
    expect(convertAmount(1, "cup", "floz")).toBeCloseTo(8, 12);
    expect(convertAmount(1, "tbsp", "tsp")).toBeCloseTo(3, 12);
    expect(convertAmount(2, "l", "ml")).toBe(2000);
  });

  it("agrees with the lb ↔ kg converter", () => {
    expect(convertAmount(225, "lb", "kg")).toBeCloseTo(lbToKg(225), 2);
    expect(convertAmount(100, "kg", "lb")).toBeCloseTo(kgToLb(100), 2);
  });

  it("bridges mass and volume as water", () => {
    expect(crossesDimension("g", "ml")).toBe(true);
    expect(crossesDimension("oz", "lb")).toBe(false);
    expect(convertAmount(250, "g", "ml")).toBe(250);
  });

  it("converts nothing from nothing", () => {
    expect(convertAmount(0, "kg", "lb")).toBe(0);
    expect(convertAmount(Number.NaN, "kg", "lb")).toBe(0);
  });
});
