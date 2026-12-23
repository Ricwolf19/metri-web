import { describe, expect, it } from "vitest";

import { getDocSlugs } from "@/lib/docs";
import type { Locale } from "@/lib/i18n/config";
import { CALC_IDS } from "@/lib/i18n/routes";
import { STAPLES } from "@/lib/foods/catalog";
import { FOOD_CATEGORIES } from "@/lib/foods/library";
import { PROGRAM_PAGE_IDS } from "@/lib/programs/catalog";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";

import {
  calcCard,
  docCard,
  exerciseCard,
  foodCard,
  foodCategoryCard,
  packagedCard,
  type OgPage,
  pageCard,
  programCard,
} from "./cards";
import { clip } from "./render";

const LOCALES: Locale[] = ["en", "es"];
const PAGES: OgPage[] = [
  "home",
  "tools",
  "docs",
  "exercises",
  "programs",
  "foods",
  "download",
  "contact",
  "quiz",
  "roadmap",
  "about",
  "privacy",
  "terms",
];

describe("Open Graph cards", () => {
  it.each(LOCALES)("every page has a titled card in %s", (locale) => {
    for (const page of PAGES) {
      const card = pageCard(page, locale);
      expect(card.title, page).not.toBe("");
      expect(card.eyebrow, page).not.toBe("");
    }
  });

  it.each(LOCALES)("every calculator shows its formula in %s", (locale) => {
    for (const id of CALC_IDS) {
      const card = calcCard(id, locale);
      expect(card.title, id).not.toBe("");
      expect(card.eyebrow, id).toContain(" · ");
    }
  });

  it.each(LOCALES)("every guide has a card in %s", (locale) => {
    for (const slug of getDocSlugs(locale)) {
      const card = docCard(slug, locale);
      expect(card?.title, slug).toBeTruthy();
      expect(card?.url, slug).toMatch(new RegExp(`/docs/${slug}$`));
    }
    expect(docCard("no-such-guide", locale)).toBeNull();
  });

  it.each(LOCALES)("every exercise has a card in %s", (locale) => {
    for (const { id } of EXERCISE_CATALOG) {
      const card = exerciseCard(id, locale);
      expect(card?.title, id).toBeTruthy();
      expect(card?.description, id).toBeTruthy();
      expect(card?.description, id).not.toContain("**");
      expect(card?.url, id).toMatch(new RegExp(`/${id}$`));
    }
    expect(exerciseCard("no-such-exercise", locale)).toBeNull();
  });

  it.each(LOCALES)(
    "every staple, an FNDDS food and every food category have a card in %s",
    (locale) => {
      for (const { id } of STAPLES) {
        const card = foodCard(id, locale);
        expect(card?.title, id).toBeTruthy();
        expect(card?.panel?.items, id).toHaveLength(4);
        expect(card?.url, id).toMatch(new RegExp(`/${id}$`));
      }
      expect(foodCard("fndds-11100000", locale)?.title).toBeTruthy();
      expect(foodCard("no-such-food", locale)).toBeNull();
      for (const category of FOOD_CATEGORIES)
        expect(
          foodCategoryCard(category, locale)?.title,
          category,
        ).toBeTruthy();
      expect(foodCategoryCard("no-such-shelf", locale)).toBeNull();
    },
  );

  it.each(LOCALES)("every program and warm-up has a card in %s", (locale) => {
    for (const id of PROGRAM_PAGE_IDS) {
      const card = programCard(id, locale);
      expect(card?.title, id).toBeTruthy();
      expect(card?.url, id).toMatch(new RegExp(`/${id}$`));
    }
    expect(programCard("no-such-program", locale)).toBeNull();
  });

  it.each(LOCALES)("a packaged product has a card in %s", (locale) => {
    const card = packagedCard("7501055300075", locale);
    expect(card?.title).toBe("Coca-Cola Sabor Original");
    expect(card?.panel?.items).toHaveLength(4);
    expect(card?.url).toMatch(/\/p\/7501055300075$/);
    // A partial label: its unknown protein reads "—".
    expect(packagedCard("0005604060382", locale)?.panel?.items[1].value).toBe(
      "—",
    );
    expect(packagedCard("7501055300076", locale)).toBeNull();
  });

  it("lists a guide's sections, not its sub-sections", () => {
    const items = docCard("tdee", "en")?.panel?.items ?? [];
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(4);
    expect(items.every((i) => !/[*`[\]]/.test(i.label))).toBe(true);
  });
});

describe("clip", () => {
  it("keeps short text and cuts long text at a word", () => {
    expect(clip("Short", 10)).toBe("Short");
    expect(clip("Find your maintenance calories today", 20)).toBe("Find your…");
  });
});
