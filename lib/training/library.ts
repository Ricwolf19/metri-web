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
import {
  type ExerciseCategory,
  MUSCLE_HEADS,
  type MuscleHead,
} from "@/lib/training/muscles";

/**
 * The public exercise library (`/exercises`, `/es/ejercicios`): the catalog
 * as pages. Everything here reads the ported app tables; only the order, the
 * labels and the links are the site's own.
 */

/** The day the library's content last changed: its sitemap `<lastmod>`. Move
 * it when a copy from the app changes what the pages say. */
export const EXERCISES_UPDATED_ON = "2026-12-28";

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

/** The index's orders: grouped by body part (its sections), or one list. */
export const EXERCISE_SORTS = [
  "category",
  "name",
  "rest-asc",
  "rest-desc",
] as const;

export type ExerciseSort = (typeof EXERCISE_SORTS)[number];

export const EXERCISE_SORT_KEY: Record<ExerciseSort, TranslationKey> = {
  category: "exercises.sort.category",
  name: "exercises.sort.name",
  "rest-asc": "exercises.sort.restAsc",
  "rest-desc": "exercises.sort.restDesc",
};

/** The index's filters, as its URL carries them (`?q=`, `?category=`,
 * `?muscle=`, `?equipment=`, `?sort=`); `""` is "any". */
export type ExerciseFilters = {
  q: string;
  category: ExerciseCategory | "";
  muscle: MuscleHead | "";
  equipment: Equipment | "";
  sort: ExerciseSort;
};

export const NO_EXERCISE_FILTERS: ExerciseFilters = {
  q: "",
  category: "",
  muscle: "",
  equipment: "",
  sort: "category",
};

const oneOf = <T extends string>(
  list: readonly T[],
  value: string | null,
): T | "" => list.find((item) => item === value) ?? "";

/** The filters a URL asks for; anything the catalog doesn't know reads as
 * "any". `kits` is the equipment the index lists. */
export const exerciseFiltersFromParams = (
  params: { get: (name: string) => string | null },
  kits: readonly Equipment[],
): ExerciseFilters => ({
  q: params.get("q") ?? "",
  category: oneOf(LIBRARY_CATEGORIES, params.get("category")),
  muscle: oneOf(MUSCLE_HEADS, params.get("muscle")),
  equipment: oneOf(kits, params.get("equipment")),
  sort: oneOf(EXERCISE_SORTS, params.get("sort")) || "category",
});

/** The query string for the filters, `""` for none (no `?`). */
export const exerciseFiltersQuery = (f: ExerciseFilters): string => {
  const params = new URLSearchParams();
  const q = f.q.trim();
  if (q) params.set("q", q);
  if (f.category) params.set("category", f.category);
  if (f.muscle) params.set("muscle", f.muscle);
  if (f.equipment) params.set("equipment", f.equipment);
  if (f.sort !== "category") params.set("sort", f.sort);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
};

/** The index filtered to a body part (an exercise page's breadcrumb). */
export const exerciseCategoryPath = (
  category: ExerciseCategory,
  locale: Locale,
): string =>
  `${routePath("exercises", locale)}${exerciseFiltersQuery({ ...NO_EXERCISE_FILTERS, category })}`;

/** A category's section on the index (grouped by body part). */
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
