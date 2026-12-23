import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { getDocSlugs } from "@/lib/docs";
import { alternatePathname } from "@/lib/i18n/routes";

import {
  catalogFood,
  catalogFoods,
  foodsInCategory,
  portionLabels,
  relatedFoods,
  STAPLES,
} from "./catalog";
import { portionEs } from "./data/portions";
import {
  categoryPages,
  FOOD_CATEGORIES,
  FOOD_COUNT,
  foodLinks,
  packagedPath,
} from "./library";
import { appNutritionDir, FOOD_FILES, rewriteFoodFile } from "./sync";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

describe("the food catalogue", () => {
  const all = catalogFoods();

  it("holds the staples and the FNDDS foods, each id once", () => {
    expect(all.length).toBe(FOOD_COUNT);
    expect(STAPLES.length).toBe(146);
    expect(new Set(all.map((f) => f.id)).size).toBe(all.length);
    for (const f of STAPLES) expect(f.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const f of all.slice(STAPLES.length))
      expect(f.id).toMatch(/^fndds-\d+$/);
  });

  it("names every food in both languages, on a known shelf, with energy", () => {
    for (const f of all) {
      expect(f.en, f.id).toBeTruthy();
      expect(f.es, f.id).toBeTruthy();
      expect(FOOD_CATEGORIES, f.id).toContain(f.category);
      expect(f.kcal, f.id).toBeGreaterThanOrEqual(0);
      expect(f.servingG, f.id).toBeGreaterThan(0);
      expect(f.fdcId, f.id).toBeGreaterThan(0);
    }
  });

  it("finds a staple and an FNDDS food by id, and nothing else", () => {
    expect(catalogFood("rice-white-raw")?.en).toBe("White rice, raw");
    expect(catalogFood("fndds-11100000")?.es).toBe("Leche");
    expect(catalogFood("no-such-food")).toBeNull();
    expect(catalogFood("fndds-0")).toBeNull();
  });

  it("writes every portion in Spanish, as the app's build guarantees", () => {
    for (const f of all)
      for (const p of f.portions)
        expect(portionEs(p.text), `${f.id}: ${p.text}`).not.toBeNull();
    expect(portionLabels(catalogFood("rice-white-raw")!, "es")[0].label).toBe(
      "1 taza",
    );
  });

  it("lists every food on exactly one category page", () => {
    const listed = FOOD_CATEGORIES.flatMap((c) => foodsInCategory(c));
    expect(listed.length).toBe(all.length);
    expect(new Set(listed.map((f) => f.id)).size).toBe(all.length);
    for (const c of FOOD_CATEGORIES)
      expect(categoryPages(foodsInCategory(c).length)).toBeGreaterThan(0);
  });

  it("relates a food to others on its shelf", () => {
    const rice = catalogFood("rice-white-cooked")!;
    const related = relatedFoods(rice);
    expect(related.length).toBeGreaterThan(0);
    for (const f of related) {
      expect(f.id).not.toBe(rice.id);
      expect(f.category).toBe(rice.category);
    }
  });

  it("switches language on the same food and category", () => {
    expect(alternatePathname("/foods/rice-white-raw", "es")).toBe(
      "/es/alimentos/rice-white-raw",
    );
    expect(alternatePathname("/es/alimentos/categoria/other/2", "en")).toBe(
      "/foods/category/other/2",
    );
    expect(alternatePathname("/foods/category/dairy", "es")).toBe(
      "/es/alimentos/categoria/dairy",
    );
    expect(alternatePathname(packagedPath("7501055300075", "en"), "es")).toBe(
      "/es/alimentos/p/7501055300075",
    );
    expect(alternatePathname("/es/alimentos/p/7501055300075", "en")).toBe(
      packagedPath("7501055300075", "en"),
    );
  });

  it("links only guides that exist in both languages", () => {
    for (const c of FOOD_CATEGORIES)
      for (const slug of foodLinks(c).docs) {
        expect(getDocSlugs("en"), slug).toContain(slug);
        expect(getDocSlugs("es"), slug).toContain(slug);
      }
  });
});

/** Every file under a directory, recursively. */
const filesIn = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (name === "node_modules" || name.startsWith(".")) return [];
    return statSync(full).isDirectory() ? filesIn(full) : [full];
  });

describe("the copied data", () => {
  it("is read only by the server-only catalogue and packaged foods", () => {
    const importers = ["app", "components", "lib", "scripts"]
      .flatMap((dir) => filesIn(path.join(ROOT, dir)))
      .filter((f) => /\.tsx?$/.test(f) && !f.includes("lib/foods/data/"))
      .filter((f) => !f.endsWith(".test.ts"))
      .filter((f) =>
        // `./data/` is these foods only from their own folder.
        (f.includes("lib/foods/")
          ? /from ["'](@\/lib\/foods|\.|\.\.)\/data\//
          : /from ["']@\/lib\/foods\/data\//
        ).test(readFileSync(f, "utf8")),
      )
      .map((f) => path.relative(ROOT, f));
    expect(importers.sort()).toEqual([
      "lib/foods/catalog.ts",
      "lib/foods/packaged.ts",
    ]);
    for (const f of importers)
      expect(readFileSync(path.join(ROOT, f), "utf8"), f).toMatch(
        /^import "server-only";/,
      );
  });

  it("copies the licence notice whole, under a note", () => {
    const md = rewriteFoodFile("ATTRIBUTION.md", "# Food data\n");
    expect(md.startsWith("<!-- COPIED")).toBe(true);
    expect(md.endsWith("# Food data\n")).toBe(true);
    expect(
      readFileSync(path.join(ROOT, "lib/foods/data/ATTRIBUTION.md"), "utf8"),
    ).toMatch(/Open Database License/);
  });

  it("points only its type imports at lib/foods/types.ts", () => {
    expect(
      rewriteFoodFile(
        "x.ts",
        "import type { A } from './foods';\nconst a = 1;",
      ),
    ).toContain("import type { A } from '../types';\nconst a = 1;");
    expect(() =>
      rewriteFoodFile("x.ts", "import { a } from './foods';"),
    ).toThrow(/type-only/);
  });
});

/**
 * The copies against the app's own files, when its checkout sits beside this
 * one (or `METRI_MOBILE` names it), byte for byte: the catalogue, the Open
 * Food Facts extract and its licence notice. CI has none and skips this; run
 * `bun run test` locally after the app's catalogue moves, then
 * `bun scripts/sync-foods.ts`.
 */
const APP = appNutritionDir(path.resolve(ROOT));

describe.skipIf(!existsSync(APP))("the copies against the app's", () => {
  it.each(FOOD_FILES)("%s matches the app's", (name) => {
    const ours = readFileSync(path.join(ROOT, "lib/foods/data", name), "utf8");
    const theirs = rewriteFoodFile(
      name,
      readFileSync(path.join(APP, name), "utf8"),
    );
    expect(
      ours === theirs,
      `${name} drifted: run bun scripts/sync-foods.ts`,
    ).toBe(true);
  });
});
