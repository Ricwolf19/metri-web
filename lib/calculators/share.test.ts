import { describe, expect, it } from "vitest";

import { CALCULATORS } from "./registry";
import { buildSearch, readState } from "./share";

const config = CALCULATORS.onerm;
const state = (qs: string) => {
  const params = new URLSearchParams(qs);
  return readState(config, (k) => params.get(k));
};

describe("readState", () => {
  it("reads set A and copies it into B outside compare mode", () => {
    const { a, b, compare } = state("weight=80&reps=3&formula=brzycki");
    expect(a).toEqual({ weight: 80, reps: 3, formula: "brzycki" });
    expect(b).toEqual(a);
    expect(b).not.toBe(a);
    expect(compare).toBe(false);
  });

  it("unpacks B in compare mode", () => {
    const { b, compare } = state("weight=80&compare=1&b=weight:90;reps:2");
    expect(compare).toBe(true);
    expect(b).toEqual({ weight: 90, reps: 2, formula: "epley" });
  });

  it("round-trips through buildSearch without foreign params", () => {
    const { a, b, compare } = state(
      "utm_source=x&weight=80&formula=nope&fbclid=y",
    );
    expect(buildSearch(config, a, b, compare)).toBe(
      "weight=80&reps=5&formula=epley",
    );
  });
});
