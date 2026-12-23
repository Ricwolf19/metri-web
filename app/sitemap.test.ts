import { describe, expect, it, vi } from "vitest";

import { CALC_IDS, ROUTES } from "@/lib/i18n/routes";
import { LEGAL_UPDATED_ON } from "@/lib/legal/content";
import { PROGRAM_PAGE_IDS } from "@/lib/programs/catalog";
import { programPath } from "@/lib/programs/library";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import { catalogFoods } from "@/lib/foods/catalog";
import {
  categoryPath,
  FOOD_CATEGORIES,
  foodPath,
  PACKAGED_INDEXABLE,
  PACKAGED_SEGMENT,
} from "@/lib/foods/library";
import { exercisePath } from "@/lib/training/library";
import { absoluteUrl } from "@/lib/utils";

import sitemap from "./sitemap";

// `cacheLife` throws outside a Next cache scope; the directive itself is inert.
vi.mock("next/cache", () => ({ cacheLife: () => undefined }));

const entries = await sitemap();
const urls = new Set(entries.map((e) => e.url));

describe("sitemap", () => {
  it("emits absolute production URLs only", () => {
    for (const url of urls) {
      expect(url).toMatch(/^https:\/\/metrifitness\.com(\/|$)/);
    }
  });

  it("never repeats a <loc>", () => {
    expect(urls.size).toBe(entries.length);
  });

  it("carries reciprocal hreflang alternates with x-default = EN", () => {
    for (const entry of entries) {
      const languages = entry.alternates?.languages as Record<string, string>;
      expect(languages.en).toBeDefined();
      expect(languages.es).toBeDefined();
      expect(languages["x-default"]).toBe(languages.en);
      // Every language version is itself submitted as its own <url>.
      expect(urls.has(languages.en)).toBe(true);
      expect(urls.has(languages.es)).toBe(true);
    }
  });

  it("lists every calculator in both languages", () => {
    for (const id of CALC_IDS) {
      expect(urls.has(absoluteUrl(ROUTES[id].en))).toBe(true);
      expect(urls.has(absoluteUrl(ROUTES[id].es))).toBe(true);
    }
  });

  it("lists the exercise library and every exercise in both languages", () => {
    for (const path of [
      ROUTES.exercises.en,
      ROUTES.exercises.es,
      ...EXERCISE_CATALOG.flatMap(({ id }) => [
        exercisePath(id, "en"),
        exercisePath(id, "es"),
      ]),
    ])
      expect(urls.has(absoluteUrl(path)), path).toBe(true);
  });

  it("lists every program and warm-up in both languages", () => {
    for (const id of PROGRAM_PAGE_IDS)
      for (const locale of ["en", "es"] as const)
        expect(urls.has(absoluteUrl(programPath(id, locale))), id).toBe(true);
  });

  it("lists the food library, every category page and every food in both languages", () => {
    for (const path of [
      ROUTES.foods.en,
      ROUTES.foods.es,
      ...FOOD_CATEGORIES.flatMap((c) => [
        categoryPath(c, "en"),
        categoryPath(c, "es"),
      ]),
      categoryPath("other", "es", 2),
      ...catalogFoods().flatMap(({ id }) => [
        foodPath(id, "en"),
        foodPath(id, "es"),
      ]),
    ])
      expect(urls.has(absoluteUrl(path)), path).toBe(true);
  });

  it("keeps the packaged products out while their pages are noindex", () => {
    const packaged = [...urls].filter((u) =>
      u.includes(`/${PACKAGED_SEGMENT}/`),
    );
    expect(packaged.length > 0).toBe(PACKAGED_INDEXABLE);
  });

  it("dates pages by their content, never by the build", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2031-01-01T00:00:00Z"));
    const later = await sitemap();
    vi.useRealTimers();
    expect(later.map((e) => [e.url, e.lastModified])).toEqual(
      entries.map((e) => [e.url, e.lastModified]),
    );
  });

  it("dates the privacy policy and the terms by their last change", () => {
    for (const id of ["privacy", "terms"] as const) {
      for (const path of [ROUTES[id].en, ROUTES[id].es]) {
        const page = entries.find((e) => e.url === absoluteUrl(path));
        expect(page?.lastModified).toEqual(new Date(LEGAL_UPDATED_ON));
      }
    }
  });

  it("keeps removed routes out", () => {
    for (const url of urls) {
      expect(url).not.toContain("/changelog");
    }
  });
});
