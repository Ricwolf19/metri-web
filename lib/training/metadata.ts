import "server-only";

import type { Metadata } from "next";

import { createT, intlLocale, type Locale } from "@/lib/i18n/config";
import { pageTitle, socialMetadata } from "@/lib/seo/pages";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import { EXERCISE_CONTENT } from "@/lib/training/exercise-content";
import {
  EQUIPMENT_KEY,
  exerciseName,
  exercisePath,
  getExercise,
  restSeconds,
  restText,
} from "@/lib/training/library";
import { muscleHeadKey } from "@/lib/training/muscles";

/** Every exercise page is prerendered, like the guides. */
export const exerciseStaticParams = () =>
  EXERCISE_CATALOG.map(({ id }) => ({ id }));

/** "quads and glutes", "cuádriceps y glúteos". */
const muscleList = (heads: readonly string[], locale: Locale) =>
  new Intl.ListFormat(intlLocale(locale), { type: "conjunction" }).format(
    heads,
  );

/** An exercise page's title, description, alternates and social tags: the
 * same slug in both languages, under each one's index. */
export const exerciseMetadata = (id: string, locale: Locale): Metadata => {
  const exercise = getExercise(id);
  if (!exercise) return {};
  const t = createT(locale);
  const name = exerciseName(id, locale);
  const title = t("exercises.pageTitle", { name });
  const description = t(
    EXERCISE_CONTENT[id]
      ? "exercises.pageDescriptionCues"
      : "exercises.pageDescription",
    {
      name,
      muscles: muscleList(
        exercise.primaryMuscles.map((m) => t(muscleHeadKey(m)).toLowerCase()),
        locale,
      ),
      equipment: t(EQUIPMENT_KEY[exercise.equipment]).toLowerCase(),
      rest: restText(restSeconds(id)),
    },
  );
  const path = exercisePath(id, locale);
  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical: path,
      languages: {
        en: exercisePath(id, "en"),
        es: exercisePath(id, "es"),
        "x-default": exercisePath(id, "en"),
      },
    },
    ...socialMetadata({ path, locale, title, description, type: "article" }),
  };
};
