import "server-only";

import { CALC_CONTENT } from "@/lib/calculators/content";
import { CALC_GROUPS } from "@/lib/calculators/groups";
import {
  CATEGORY_LABEL,
  DOC_CATEGORIES,
  getAllDocs,
  getDoc,
  getToc,
} from "@/lib/docs";
import { createT, type Locale } from "@/lib/i18n/config";
import { type CalcRouteId, CALC_IDS, routePath } from "@/lib/i18n/routes";
import { formatNumber } from "@/lib/foods/amount-text";
import { catalogFood, foodName, foodsInCategory } from "@/lib/foods/catalog";
import {
  categoryPath,
  FOOD_CATEGORIES,
  FOOD_CATEGORY_KEY,
  FOOD_COUNT,
  foodPath,
  isFoodCategory,
  packagedPath,
} from "@/lib/foods/library";
import { packagedPageProduct } from "@/lib/foods/packaged-view";
import { LEGAL_CONTENT } from "@/lib/legal/content";
import { getProgram, getPrograms, getWarmup } from "@/lib/programs/catalog";
import { programPath } from "@/lib/programs/library";
import { AREA_KEY, QUIZ_AREAS } from "@/lib/quiz/areas";
import { STAGES } from "@/lib/roadmap/steps";
import { sectionCopy } from "@/lib/seo/pages";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import { EXERCISE_CONTENT } from "@/lib/training/exercise-content";
import {
  EQUIPMENT_KEY,
  EXERCISE_CATEGORY_KEY,
  exerciseName,
  exercisePath,
  getExercise,
  LIBRARY_CATEGORIES,
  restSeconds,
  restText,
} from "@/lib/training/library";
import { muscleHeadKey } from "@/lib/training/muscles";

import { type OgCard, ogUrl } from "./render";

/**
 * What each page's Open Graph card says, in the page's language. Pages with
 * something to show beyond their title get a panel: a guide its sections, a
 * calculator its formula, an index what it holds. The segment's
 * `opengraph-image.tsx` passes the result to `renderOgCard`.
 */

export type OgPage =
  | "home"
  | "tools"
  | "docs"
  | "exercises"
  | "programs"
  | "foods"
  | "download"
  | "contact"
  | "quiz"
  | "roadmap"
  | "about"
  | "privacy"
  | "terms";

const base = (page: OgPage, locale: Locale) => ({
  url: ogUrl(routePath(page, locale)),
  note: createT(locale)("og.note"),
});

/** A section or static page. */
export const pageCard = (page: OgPage, locale: Locale): OgCard => {
  const t = createT(locale);
  switch (page) {
    case "home":
      return {
        ...base(page, locale),
        eyebrow: t("og.homeEyebrow"),
        title: t("hero.title"),
        description: t("hero.subtitle"),
        panel: {
          items: [
            { value: String(CALC_IDS.length), label: t("stats.calculators") },
            {
              value: String(getAllDocs(locale).length),
              label: t("stats.guides"),
            },
            {
              value: String(EXERCISE_CATALOG.length),
              label: t("stats.exercises"),
            },
          ],
        },
      };
    case "tools":
      return {
        ...base(page, locale),
        ...sectionCopy("tools", locale),
        chips: [t("og.calcCount", { n: CALC_IDS.length })],
        panel: {
          items: CALC_GROUPS.map((group) => ({
            value: String(group.calcs.length),
            label: t(group.key),
          })),
        },
      };
    case "docs": {
      const docs = getAllDocs(locale);
      return {
        ...base(page, locale),
        ...sectionCopy("docs", locale),
        chips: [t("og.guideCount", { n: docs.length })],
        panel: {
          title: t("og.topics"),
          items: DOC_CATEGORIES.map((category) => ({
            value: String(docs.filter((d) => d.category === category).length),
            label: t(CATEGORY_LABEL[category]),
          })).filter((item) => Number(item.value) > 1),
        },
      };
    }
    case "exercises":
      return {
        ...base(page, locale),
        ...sectionCopy("exercises", locale),
        chips: [t("exercises.count", { n: EXERCISE_CATALOG.length })],
        panel: {
          items: LIBRARY_CATEGORIES.map((category) => ({
            value: String(
              EXERCISE_CATALOG.filter((e) => e.category === category).length,
            ),
            label: t(EXERCISE_CATEGORY_KEY[category]),
          })),
        },
      };
    case "programs":
      return {
        ...base(page, locale),
        ...sectionCopy("programs", locale),
        panel: {
          items: getPrograms(locale).map((p) => ({
            value: `${p.weeks}`,
            label: p.name,
          })),
        },
      };
    case "foods":
      return {
        ...base(page, locale),
        ...sectionCopy("foods", locale),
        chips: [t("foods.count", { n: formatNumber(FOOD_COUNT, locale, 0) })],
        panel: {
          items: FOOD_CATEGORIES.slice(0, 6).map((category) => ({
            value: String(foodsInCategory(category).length),
            label: t(FOOD_CATEGORY_KEY[category]),
          })),
        },
      };
    case "quiz":
      return {
        ...base(page, locale),
        ...sectionCopy("quiz", locale),
        panel: {
          title: t("og.areas"),
          items: QUIZ_AREAS.map((area) => ({ label: t(AREA_KEY[area]) })),
        },
      };
    case "roadmap":
      return {
        ...base(page, locale),
        ...sectionCopy("roadmap", locale),
        panel: {
          title: t("og.stages"),
          items: STAGES.map((stage, i) => ({
            value: String(i + 1),
            label: t(`roadmap.stage.${stage}`),
          })),
        },
      };
    case "download":
    case "contact":
      return { ...base(page, locale), ...sectionCopy(page, locale) };
    case "about":
    case "privacy":
    case "terms": {
      const { title, lead } = LEGAL_CONTENT[page][locale];
      return {
        ...base(page, locale),
        eyebrow: t(`footer.${page}`),
        title,
        description: lead,
      };
    }
  }
};

/** A calculator: its name and tagline, its group, and the formula. */
export const calcCard = (id: CalcRouteId, locale: Locale): OgCard => {
  const t = createT(locale);
  const content = CALC_CONTENT[id][locale];
  const group = CALC_GROUPS.find((g) => g.calcs.includes(id));
  const formula = content.formula
    ?.split("\n")
    .filter(Boolean)
    .slice(0, 4)
    .map((line) => ({ label: line }));
  return {
    url: ogUrl(routePath(id, locale)),
    note: t("og.note"),
    eyebrow: group ? `${t("nav.tools")} · ${t(group.key)}` : t("nav.tools"),
    title: content.h1,
    description: content.tagline,
    panel: formula?.length
      ? { title: t("calc.formula"), items: formula, code: true }
      : undefined,
  };
};

/** Markdown out of a heading: links, emphasis and code marks. */
const plain = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim();

/** A guide: its title and summary, its topic and reading time, and the
 * first sections it covers. Null for a slug with no guide in that language. */
export const docCard = (slug: string, locale: Locale): OgCard | null => {
  const doc = getDoc(locale, slug);
  if (!doc) return null;
  const t = createT(locale);
  const sections = getToc(doc.content)
    .filter((item) => item.depth === 2)
    .slice(0, 4)
    .map((item) => ({ label: plain(item.text) }));
  return {
    url: ogUrl(`${routePath("docs", locale)}/${slug}`),
    note: t("og.note"),
    eyebrow: `${t("nav.docs")} · ${t(CATEGORY_LABEL[doc.meta.category])}`,
    title: doc.meta.title,
    description: doc.meta.description,
    chips: [t("docs.readingTime", { minutes: doc.meta.readingMinutes })],
    panel: sections.length
      ? { title: t("docs.onThisPage"), items: sections }
      : undefined,
  };
};

/** An exercise: its name and lead cue, its kit and rest, and the muscles it
 * trains most. Null for an id the catalog doesn't have. */
export const exerciseCard = (id: string, locale: Locale): OgCard | null => {
  const exercise = getExercise(id);
  if (!exercise) return null;
  const t = createT(locale);
  const summary = EXERCISE_CONTENT[id]?.[locale].summary;
  const muscles = exercise.primaryMuscles.map((m) => t(muscleHeadKey(m)));
  return {
    url: ogUrl(exercisePath(id, locale)),
    note: t("og.note"),
    eyebrow: `${t("exercises.eyebrow")} · ${t(EXERCISE_CATEGORY_KEY[exercise.category])}`,
    title: exerciseName(id, locale),
    description: summary ? plain(summary) : muscles.join(" · "),
    chips: [
      t(EQUIPMENT_KEY[exercise.equipment]),
      `${t("exercises.rest")}: ${restText(restSeconds(id))}`,
    ],
    panel: {
      title: t("exercises.primary"),
      items: muscles.map((label) => ({ label })),
    },
  };
};

/** A program (its lead, its facts, its phases) or a warm-up (its steps).
 * Null for an id the library doesn't have. */
export const programCard = (id: string, locale: Locale): OgCard | null => {
  const t = createT(locale);
  const base = { url: ogUrl(programPath(id, locale)), note: t("og.note") };
  const program = getProgram(id, locale);
  if (program)
    return {
      ...base,
      eyebrow: `${t("programs.eyebrow")} · ${t(program.home ? "programs.home" : "programs.gym")}`,
      title: program.name,
      description: program.description,
      chips: program.facts,
      panel: {
        title: t("programs.plan"),
        items: program.phases.slice(0, 4).map(({ name }) => ({ label: name })),
      },
    };
  const warmup = getWarmup(id, locale);
  return (
    warmup && {
      ...base,
      eyebrow: t("programs.warmups"),
      title: warmup.name,
      description: warmup.description,
      chips: [t("programs.stepCount", { n: warmup.steps.length })],
      panel: {
        title: t("programs.steps"),
        items: warmup.steps.slice(0, 4).map(({ name }) => ({ label: name })),
      },
    }
  );
};

/** A food: its name, its shelf, and what 100 g of it holds. Null for an id
 * the catalogue doesn't have. */
export const foodCard = (id: string, locale: Locale): OgCard | null => {
  const food = catalogFood(id);
  if (!food) return null;
  const t = createT(locale);
  const g = (n: number) => `${formatNumber(n, locale, 1)} g`;
  return {
    url: ogUrl(foodPath(id, locale)),
    note: t("og.note"),
    eyebrow: `${t("foods.eyebrow")} · ${t(FOOD_CATEGORY_KEY[food.category])}`,
    title: foodName(food, locale),
    description: t("foods.rawNote"),
    chips: [
      `${formatNumber(food.kcal, locale, 0)} kcal · ${t("foods.per100")}`,
    ],
    panel: {
      title: t("foods.copy.per100"),
      items: [
        { value: formatNumber(food.kcal, locale, 0), label: t("foods.kcal") },
        { value: g(food.proteinG), label: t("foods.protein") },
        { value: g(food.carbsG), label: t("foods.carbs") },
        { value: g(food.fatG), label: t("foods.fat") },
      ],
    },
  };
};

/** A packaged product (Open Food Facts): its name and brand, per 100 g or
 * ml, an unknown macro "—", the ODbL credit as its note. */
export const packagedCard = (code: string, locale: Locale): OgCard | null => {
  const row = packagedPageProduct(code);
  if (!row) return null;
  const t = createT(locale);
  const unit = row.perMl ? "ml" : "g";
  const g = (n: number | null) =>
    n == null ? "—" : `${formatNumber(n, locale, 1)} g`;
  const kcal = formatNumber(row.kcal ?? 0, locale, 0);
  return {
    url: ogUrl(packagedPath(code, locale)),
    note: t("foods.packaged.credit"),
    eyebrow: t("foods.packaged.eyebrow"),
    title: row.name,
    description:
      [row.brand, row.quantity].filter(Boolean).join(" · ") ||
      t("foods.packaged.labelNote"),
    chips: [`${kcal} kcal · 100 ${unit}`],
    panel: {
      title: `100 ${unit}`,
      items: [
        { value: kcal, label: t("foods.kcal") },
        { value: g(row.proteinG), label: t("foods.protein") },
        { value: g(row.carbsG), label: t("foods.carbs") },
        { value: g(row.fatG), label: t("foods.fat") },
      ],
    },
  };
};

/** A food category: its name, how many foods, and its first staples. */
export const foodCategoryCard = (
  category: string,
  locale: Locale,
): OgCard | null => {
  if (!isFoodCategory(category)) return null;
  const t = createT(locale);
  const foods = foodsInCategory(category);
  const name = t(FOOD_CATEGORY_KEY[category]);
  return {
    url: ogUrl(categoryPath(category, locale)),
    note: t("og.note"),
    eyebrow: t("foods.title"),
    title: name,
    description: t("foods.categoryDescription", {
      n: formatNumber(foods.length, locale, 0),
      category: name.toLowerCase(),
    }),
    chips: [t("foods.count", { n: formatNumber(foods.length, locale, 0) })],
    panel: {
      title: t("foods.staples"),
      items: foods.slice(0, 4).map((f) => ({
        value: formatNumber(f.kcal, locale, 0),
        label: foodName(f, locale),
      })),
    },
  };
};
