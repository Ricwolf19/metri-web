import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The Terms' word on the sync pause follows `SYNC_PAUSED` (`lib/sync/paused.ts`)
 * in both languages: said while the bridges are off, gone once they are back.
 */

const PAUSE: Record<"en" | "es", RegExp> = {
  en: /paused for maintenance/,
  es: /pausado temporalmente por mantenimiento/,
};

const termsWith = async (paused: boolean) => {
  vi.resetModules();
  vi.doMock("@/lib/sync/paused", () => ({ SYNC_PAUSED: paused }));
  const { LEGAL_CONTENT } = await import("./content");
  return LEGAL_CONTENT.terms;
};

const paragraphs = (sections: { body: string[] }[]) =>
  sections.flatMap((section) => section.body);

afterEach(() => {
  vi.doUnmock("@/lib/sync/paused");
});

describe("the Terms and the sync pause", () => {
  it.each(["en", "es"] as const)(
    "say the pause in %s while it holds",
    async (locale) => {
      const terms = await termsWith(true);
      expect(
        paragraphs(terms[locale].sections).filter((p) => PAUSE[locale].test(p)),
      ).toHaveLength(1);
    },
  );

  it.each(["en", "es"] as const)(
    "drop it in %s once sync resumes",
    async (locale) => {
      const terms = await termsWith(false);
      expect(
        paragraphs(terms[locale].sections).some((p) => PAUSE[locale].test(p)),
      ).toBe(false);
    },
  );
});
