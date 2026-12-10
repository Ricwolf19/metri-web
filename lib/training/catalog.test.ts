import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { getDocSlugs } from "@/lib/docs";
import { en } from "@/lib/i18n/en";
import { alternatePathname } from "@/lib/i18n/routes";

import { EQUIPMENT, EXERCISE_CATALOG } from "./catalog";
import { CATALOG_REST_SECONDS } from "./catalog-rest";
import { EXERCISE_CONTENT } from "./exercise-content";
import { EXERCISE_NAMES } from "./exercise-names";
import {
  EXERCISE_CATEGORY_KEY,
  exerciseLinks,
  LIBRARY_CATEGORIES,
  relatedExercises,
  REST_TIER_KEY,
} from "./library";
import { isExerciseCategory, MUSCLE_HEADS } from "./muscles";

const ids = EXERCISE_CATALOG.map((e) => e.id);
const catalogIds = new Set(ids);
const heads = new Set<string>(MUSCLE_HEADS);

describe("the exercise catalog", () => {
  it("names every exercise once, by a stable kebab-case id", () => {
    expect(catalogIds.size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("files every exercise under a known category, kit and muscles", () => {
    for (const e of EXERCISE_CATALOG) {
      expect(isExerciseCategory(e.category), e.id).toBe(true);
      expect(LIBRARY_CATEGORIES, e.id).toContain(e.category);
      expect(EQUIPMENT, e.id).toContain(e.equipment);
      expect(e.primaryMuscles.length, e.id).toBeGreaterThan(0);
      for (const m of [...e.primaryMuscles, ...e.secondaryMuscles])
        expect(heads.has(m), `${e.id}: ${m}`).toBe(true);
      // A head is main or helper, never both.
      expect(
        e.secondaryMuscles.filter((m) => e.primaryMuscles.includes(m)),
        e.id,
      ).toEqual([]);
    }
  });

  it("names every exercise in both languages, and nothing else", () => {
    for (const id of ids) {
      expect(EXERCISE_NAMES[id]?.en, id).toBeTruthy();
      expect(EXERCISE_NAMES[id]?.es, id).toBeTruthy();
    }
    expect(
      Object.keys(EXERCISE_NAMES).filter((id) => !catalogIds.has(id)),
    ).toEqual([]);
  });

  it("rests every exercise on one of the tiers, and nothing else", () => {
    for (const id of ids) {
      const rest = CATALOG_REST_SECONDS[id];
      expect(rest, id).toBeDefined();
      expect(REST_TIER_KEY[rest], `${id}: ${rest}`).toBeDefined();
    }
    expect(
      Object.keys(CATALOG_REST_SECONDS).filter((id) => !catalogIds.has(id)),
    ).toEqual([]);
  });

  it("writes the cues of a catalog exercise in both languages", () => {
    for (const [id, content] of Object.entries(EXERCISE_CONTENT)) {
      expect(catalogIds.has(id), id).toBe(true);
      for (const cues of [content.en, content.es]) {
        expect(cues.summary, id).toBeTruthy();
        expect(cues.execution.length, id).toBeGreaterThan(0);
        // `**bold**` is the one markup, and it always closes.
        for (const line of [
          cues.summary,
          ...(cues.setup ?? []),
          ...cues.execution,
          ...cues.mistakes,
          ...(cues.notes ?? []),
        ])
          expect((line.match(/\*\*/g)?.length ?? 0) % 2, line).toBe(0);
      }
      // A translation, line for line.
      for (const part of ["setup", "execution", "mistakes", "notes"] as const)
        expect(content.es[part]?.length, `${id} ${part}`).toBe(
          content.en[part]?.length,
        );
    }
  });

  // Pinned from the app's 2026-12-03 muscle re-read: the stale copy this
  // replaced missed 32 exercises and the adductors of every squat.
  it("carries the app's re-read muscles and its newest exercises", () => {
    const squat = EXERCISE_CATALOG.find((e) => e.id === "barbell-back-squat");
    expect(squat?.secondaryMuscles).toContain("adductors");
    expect(catalogIds.has("supinated-lat-pulldown")).toBe(true);
    expect(catalogIds.has("hanging-knee-raise")).toBe(true);
    expect(CATALOG_REST_SECONDS["barbell-back-squat"]).toBe(210);
  });
});

describe("the exercise library", () => {
  it("labels every category it lists", () => {
    for (const category of LIBRARY_CATEGORIES)
      expect(en[EXERCISE_CATEGORY_KEY[category]]).toBeTruthy();
  });

  it("relates every exercise to others that share a main muscle", () => {
    for (const e of EXERCISE_CATALOG) {
      const related = relatedExercises(e);
      expect(related.length, e.id).toBeGreaterThan(0);
      expect(
        related.map((r) => r.id),
        e.id,
      ).not.toContain(e.id);
      for (const r of related)
        expect(
          r.primaryMuscles.some((m) => e.primaryMuscles.includes(m)),
          `${e.id} → ${r.id}`,
        ).toBe(true);
    }
  });

  it("links only guides that exist in both languages", () => {
    const slugs = {
      en: new Set(getDocSlugs("en")),
      es: new Set(getDocSlugs("es")),
    };
    for (const e of EXERCISE_CATALOG)
      for (const slug of exerciseLinks(e).docs) {
        expect(slugs.en.has(slug), slug).toBe(true);
        expect(slugs.es.has(slug), slug).toBe(true);
      }
  });

  it("switches language on an exercise page, slug kept", () => {
    expect(alternatePathname("/exercises/deadlift", "es")).toBe(
      "/es/ejercicios/deadlift",
    );
    expect(alternatePathname("/es/ejercicios/deadlift", "en")).toBe(
      "/exercises/deadlift",
    );
    expect(alternatePathname("/exercises", "es")).toBe("/es/ejercicios");
  });
});

/**
 * The port against the app's own tables, when its checkout sits beside this
 * one (root AGENTS.md, Two repos). CI has no app checkout and skips it; run
 * locally, it fails the moment the app's catalog moves without this side.
 */
const APP = fileURLToPath(
  new URL("../../../metri-mobile/src/features/training/", import.meta.url),
);

describe.skipIf(!existsSync(APP))("the catalog against the app's", () => {
  it("has the app's exercises, names, rests and cues", async () => {
    const [seed, content, rest] = await Promise.all([
      import(/* @vite-ignore */ `${APP}exercises.seed.ts`),
      import(/* @vite-ignore */ `${APP}exercise-content.ts`),
      import(/* @vite-ignore */ `${APP}catalog-rest.ts`),
    ]);
    expect(EXERCISE_CATALOG).toEqual(seed.EXERCISE_SEEDS);
    expect(EXERCISE_NAMES).toEqual(content.EXERCISE_NAMES);
    expect(EXERCISE_CONTENT).toEqual(content.EXERCISE_CONTENT);
    expect(CATALOG_REST_SECONDS).toEqual(rest.CATALOG_REST_SECONDS);
  });
});
