import { describe, expect, it } from "vitest";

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
  it.each(["en", "es"] as const)(
    "says the lean basis per kg in metric and per lb in imperial, in %s",
    (locale) => {
      const t = createT(locale);
      const metric = resultNoteKey(lean(), false);
      const imperial = resultNoteKey(lean(), true);
      expect(metric && t(metric)).toContain("2.2 g/kg");
      expect(imperial && t(imperial)).toContain("1.0 g/lb");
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
