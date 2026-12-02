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

/**
 * Deleting an account is asked for from the contact page only, never in a
 * GitHub issue: an issue is public, and the request would carry the account's
 * email for anyone to read.
 */
describe("account deletion in the legal pages", () => {
  const DELETION: Record<"en" | "es", RegExp> = {
    en: /delet/i,
    es: /elimin/i,
  };
  const CONTACT: Record<"en" | "es", RegExp> = {
    en: /contact page/,
    es: /página de contacto/,
  };
  const ISSUE_ROUTE: Record<"en" | "es", RegExp> = {
    en: /open an issue|or in an issue/i,
    es: /abre un issue|o en un issue/i,
  };

  it.each(["en", "es"] as const)(
    "goes through the contact page, never an issue, in %s",
    async (locale) => {
      vi.resetModules();
      const { LEGAL_CONTENT } = await import("./content");
      const deletion = (["privacy", "terms"] as const)
        .flatMap((doc) => paragraphs(LEGAL_CONTENT[doc][locale].sections))
        .filter((p) => DELETION[locale].test(p));
      expect(deletion.length).toBeGreaterThan(0);
      for (const p of deletion) {
        expect(p).toMatch(CONTACT[locale]);
        expect(p).not.toMatch(ISSUE_ROUTE[locale]);
      }
    },
  );
});
