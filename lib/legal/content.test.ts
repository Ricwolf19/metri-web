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

describe("the legal pages' last-updated date", () => {
  it("names LEGAL_UPDATED_ON's month and year in every 'updated' line", async () => {
    vi.resetModules();
    const { LEGAL_CONTENT, LEGAL_UPDATED_ON } = await import("./content");
    const day = new Date(`${LEGAL_UPDATED_ON}T12:00:00Z`);
    for (const doc of ["privacy", "terms"] as const) {
      for (const locale of ["en", "es"] as const) {
        const month = day.toLocaleDateString(locale, {
          month: "long",
          timeZone: "UTC",
        });
        const updated = LEGAL_CONTENT[doc][locale].updated.toLowerCase();
        expect(updated).toContain(month.toLowerCase());
        expect(updated).toContain(String(day.getUTCFullYear()));
      }
    }
  });
});

describe("the privacy policy and the unconfirmed-account purge", () => {
  it.each([
    ["en", /once a month, we remove those at least (\d+) days old/],
    ["es", /una vez al mes, quitamos las que tienen al menos (\d+) días/],
  ] as const)(
    "says in %s when /api/cron/purge-unverified deletes one",
    async (locale, sentence) => {
      vi.resetModules();
      const { LEGAL_CONTENT } = await import("./content");
      const { UNVERIFIED_GRACE_DAYS } = await import("@/lib/auth/unverified");
      const said = paragraphs(LEGAL_CONTENT.privacy[locale].sections)
        .map((paragraph) => sentence.exec(paragraph)?.[1])
        .find(Boolean);
      expect(Number(said)).toBe(UNVERIFIED_GRACE_DAYS);
    },
  );
});

/**
 * The online food search (`lib/foods`): the app's is an opt-in, the site's is
 * open to anyone, and the policy says what each reaches and what it sends, in
 * both languages, with USDA FoodData Central's credit. The app copies this
 * section word for word.
 */
describe("the privacy policy and the online food search", () => {
  it.each([
    [
      "en",
      /its own food library: foods from USDA, and packaged products from Open Food Facts/,
      /USDA FoodData Central/,
      /only the words you search/,
      /with or without an account/,
      "Food data: USDA FoodData Central",
    ],
    [
      "es",
      /su propia biblioteca de alimentos: alimentos del USDA y productos empacados de Open Food Facts/,
      /USDA FoodData Central/,
      /solo las palabras que buscas/,
      /con o sin cuenta/,
      "Datos de alimentos: USDA FoodData Central",
    ],
  ] as const)(
    "names the services and what is sent, in %s",
    async (locale, off, usda, sent, site, label) => {
      vi.resetModules();
      const { LEGAL_CONTENT } = await import("./content");
      const text = paragraphs(LEGAL_CONTENT.privacy[locale].sections).join(" ");
      expect(text).toMatch(off);
      expect(text).toMatch(usda);
      expect(text).toMatch(sent);
      expect(text).toMatch(site);
      expect(text).not.toMatch(/fatsecret/i);
      const credit = LEGAL_CONTENT.privacy[locale].sections.find((s) => s.link);
      expect(credit?.link).toEqual({ label, href: "https://fdc.nal.usda.gov" });
    },
  );
});
