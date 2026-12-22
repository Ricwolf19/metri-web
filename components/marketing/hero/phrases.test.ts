import { describe, expect, it } from "vitest";

import { en } from "@/lib/i18n/en";
import { es } from "@/lib/i18n/es";

import { PHRASE_LENGTH, PHRASES, phraseText } from "./phrases";

const LOCALES = { en, es } as const;

describe("hero phrases", () => {
  it.each(Object.entries(LOCALES))(
    "every %s phrase fits the two-line band",
    (_, dict) => {
      for (const key of PHRASES) {
        const { length } = phraseText(dict[key]);
        expect(length, key).toBeGreaterThanOrEqual(PHRASE_LENGTH.min);
        expect(length, key).toBeLessThanOrEqual(PHRASE_LENGTH.max);
      }
    },
  );

  it.each(Object.entries(LOCALES))(
    "every %s phrase stars one part for the brand",
    (_, dict) => {
      for (const key of PHRASES) {
        expect(dict[key].match(/\*[^*]+\*/g), key).toHaveLength(1);
        expect(dict[key].split("*"), key).toHaveLength(3);
      }
    },
  );

  it("keeps phrase 1, the page's h1", () => {
    expect(phraseText(en["hero.phrase.1"])).toBe(
      "Train with the numbers in view.",
    );
    expect(phraseText(es["hero.phrase.1"])).toBe(
      "Entrena con los números a la vista.",
    );
  });
});
