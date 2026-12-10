import { describe, expect, it } from "vitest";

import { CALC_CONTENT } from "@/lib/calculators/content";
import { APP_CALC_IDS } from "@/lib/calculators/groups";
import { en } from "@/lib/i18n/en";
import { es } from "@/lib/i18n/es";

// Guides & tools' Tools shelf names each calculator and says what it works
// out as metrifitness.com's tools index does: the phone's copy is the calculator's
// own h1 and tagline, so the two never drift.
const DICTS = { en, es } as const;

describe("Guides & tools mock: tool copy", () => {
  for (const locale of ["en", "es"] as const) {
    for (const id of APP_CALC_IDS) {
      it(`${locale} ${id} reads as its calculator`, () => {
        const content = CALC_CONTENT[id][locale];
        expect(DICTS[locale][`tour.mock.guides.tool.${id}`]).toBe(content.h1);
        expect(DICTS[locale][`tour.mock.guides.tool.${id}Body`]).toBe(
          content.tagline,
        );
      });
    }
  }
});
