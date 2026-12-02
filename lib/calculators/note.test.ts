import { describe, expect, it } from "vitest";

import { KG_PER_LB } from "@/lib/calculations";
import { PROTEIN_PER_KG_LEAN } from "@/lib/calculations/shared";
import { createT } from "@/lib/i18n/config";

import { macrosConfig } from "./configs/energy";
import { resultNoteKey } from "./types";

/** Macros with a body fat reading: protein rides on lean mass (`basis: lean`). */
const lean = () => {
  const result = macrosConfig.compute({
    calories: 2500,
    weight: 80,
    goal: "maintain",
    bodyFat: 15,
  });
  if (!result) throw new Error("macros computed nothing");
  return result;
};

describe("the result's note follows the units", () => {
  // The copy writes the rate out, so hold it to the math: 2.2 g/kg is 1.0 g/lb.
  const perKg = PROTEIN_PER_KG_LEAN.toFixed(1);
  const perLb = (PROTEIN_PER_KG_LEAN * KG_PER_LB).toFixed(1);

  it.each(["en", "es"] as const)(
    "says the lean basis per kg in metric and per lb in imperial, in %s",
    (locale) => {
      const t = createT(locale);
      const metric = resultNoteKey(lean(), false);
      const imperial = resultNoteKey(lean(), true);
      expect(metric && t(metric)).toContain(`${perKg} g/kg`);
      expect(imperial && t(imperial)).toContain(`${perLb} g/lb`);
    },
  );

  it("keeps a note that names no unit in both", () => {
    const result = macrosConfig.compute({
      calories: 800,
      weight: 150,
      goal: "cut",
      bodyFat: 0,
    });
    expect(result?.noteKey).toBe("calc.macrosCarbsExhausted");
    expect(result && resultNoteKey(result, true)).toBe(
      "calc.macrosCarbsExhausted",
    );
  });
});
