import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  stepAt,
  TOUR_PIN_QUERY,
  TOUR_WIDE_QUERY,
} from "@/components/marketing/tour-scroll";

// The tour's markup follows these queries in CSS and its script in JS; if the
// two drift, the stage pins where nothing steps it, or steps where it can't
// pin.
const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

describe("tour scroll", () => {
  it("pins where the `tour-pin` variant does", () => {
    const variant = /@custom-variant tour-pin \(@media (.+)\);/.exec(css)?.[1];
    expect(variant).toBe(TOUR_PIN_QUERY);
  });

  it("switches layouts at Tailwind's default `lg`", () => {
    expect(css).not.toMatch(/--breakpoint-lg\s*:/);
    expect(TOUR_WIDE_QUERY).toBe("(min-width: 64rem)");
  });

  it("clamps a position to a step", () => {
    expect(stepAt(-0.5, 5)).toBe(0);
    expect(stepAt(0, 5)).toBe(0);
    expect(stepAt(2.99, 5)).toBe(2);
    expect(stepAt(5, 5)).toBe(4);
  });
});
