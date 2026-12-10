import type { Locale } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";
import { type CalcRouteId, routePath } from "@/lib/i18n/routes";
import {
  type CatalogExercise,
  type Equipment,
  EXERCISE_CATALOG,
} from "@/lib/training/catalog";
import { CATALOG_REST_SECONDS } from "@/lib/training/catalog-rest";
import { EXERCISE_NAMES } from "@/lib/training/exercise-names";
import type { ExerciseCategory } from "@/lib/training/muscles";

/**
 * The public exercise library (`/exercises`, `/es/ejercicios`): the catalog
 * as pages. Everything here reads the ported app tables; only the order, the
 * labels and the links are the site's own.
 */

/** The day the library's content last changed: its sitemap `<lastmod>`. */
export const EXERCISES_UPDATED_ON = "2026-12-10";

/** The index's sections, top to bottom. */
export const LIBRARY_CATEGORIES: readonly ExerciseCategory[] = [
  "chest",
  "back",
  "shoulders",
  "arms",
  "legs",
  "core",
];

export const EXERCISE_CATEGORY_KEY: Record<ExerciseCategory, TranslationKey> = {
  chest: "exercises.category.chest",
  back: "exercises.category.back",
  legs: "exercises.category.legs",
  shoulders: "exercises.category.shoulders",
  arms: "exercises.category.arms",
  core: "exercises.category.core",
  full_body: "exercises.category.full_body",
  cardio: "exercises.category.cardio",
};

export const EQUIPMENT_KEY: Record<Equipment, TranslationKey> = {
  barbell: "equipment.barbell",
  dumbbell: "equipment.dumbbell",
  machine: "equipment.machine",
  cable: "equipment.cable",
  bodyweight: "equipment.bodyweight",
  kettlebell: "equipment.kettlebell",
  band: "equipment.band",
  other: "equipment.other",
};

/** What each rest in `CATALOG_REST_SECONDS` stands for (its tiers). */
export const REST_TIER_KEY: Readonly<Record<number, TranslationKey>> = {
  210: "exercises.restTier.210",
  180: "exercises.restTier.180",
  150: "exercises.restTier.150",
  120: "exercises.restTier.120",
  90: "exercises.restTier.90",
  75: "exercises.restTier.75",
};

const BY_ID = new Map(EXERCISE_CATALOG.map((e) => [e.id, e]));

export const getExercise = (id: string): CatalogExercise | null =>
  BY_ID.get(id) ?? null;

export const exerciseName = (id: string, locale: Locale): string =>
  EXERCISE_NAMES[id]?.[locale] ?? BY_ID.get(id)?.name ?? id;

export const exercisePath = (id: string, locale: Locale): string =>
  `${routePath("exercises", locale)}/${id}`;

/** A category's section on the index: its rail link and the breadcrumb's. */
export const exerciseSectionId = (category: ExerciseCategory): string =>
  `exercises-${category}`;

/** The rest the app starts the exercise on, in seconds. */
export const restSeconds = (id: string): number => CATALOG_REST_SECONDS[id];

/** "3:30", as the app's rest timer writes it. */
export const restText = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * Up to `n` other exercises that train what this one trains most, closest
 * first: a shared main muscle counts most, then a main muscle this one also
 * works, then the same category, then the catalog's order.
 */
export const relatedExercises = (
  exercise: CatalogExercise,
  n = 4,
): CatalogExercise[] => {
  const primary = new Set<string>(exercise.primaryMuscles);
  const secondary = new Set<string>(exercise.secondaryMuscles);
  return EXERCISE_CATALOG.filter((other) => other.id !== exercise.id)
    .map((other, order) => {
      const shared = other.primaryMuscles.filter((m) => primary.has(m)).length;
      const helped = other.primaryMuscles.filter((m) => secondary.has(m));
      const sameCategory = other.category === exercise.category ? 1 : 0;
      return {
        other,
        order,
        shared,
        score: 3 * shared + helped.length + sameCategory,
      };
    })
    .filter((c) => c.shared > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, n)
    .map((c) => c.other);
};

/** Kit a home gym has: an exercise done with it links the home guide. */
const HOME_KIT = new Set<Equipment>(["bodyweight", "band", "kettlebell"]);

/** The guides and calculators an exercise page sends its reader on to. */
export const exerciseLinks = (
  exercise: CatalogExercise,
): { docs: string[]; calcs: CalcRouteId[] } => ({
  docs: [
    "lifting-technique",
    "progressive-overload",
    ...(HOME_KIT.has(exercise.equipment) ? ["training-at-home"] : []),
  ],
  calcs: [
    ...(exercise.equipment === "bodyweight" || exercise.equipment === "band"
      ? []
      : (["onerm"] as const)),
    ...(exercise.equipment === "barbell" ? (["plates"] as const) : []),
  ],
});
