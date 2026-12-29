import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";

import { CALC_IDS, ROUTES, type RouteId } from "@/lib/i18n/routes";
import { getDoc, getDocSlugs } from "@/lib/docs";
import { DOC_LAST_REVIEWED } from "@/lib/docs/sources";
import { CALC_LAST_REVIEWED } from "@/lib/calculators/sources";
import { LEGAL_UPDATED_ON } from "@/lib/legal/content";
import { catalogFoods, foodsInCategory } from "@/lib/foods/catalog";
import {
  categoryPages,
  categoryPath,
  FOOD_CATEGORIES,
  FOODS_UPDATED_ON,
  foodPath,
  PACKAGED_INDEXABLE,
  packagedPath,
} from "@/lib/foods/library";
import { packagedEntries } from "@/lib/foods/packaged";
import { PROGRAM_PAGE_IDS } from "@/lib/programs/catalog";
import { programPath, PROGRAMS_UPDATED_ON } from "@/lib/programs/library";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import { EXERCISES_UPDATED_ON, exercisePath } from "@/lib/training/library";
import { absoluteUrl } from "@/lib/utils";

type Entry = MetadataRoute.Sitemap[number];

/** One `<url>` block per language version, each carrying the full reciprocal
 * alternate set — Google's hreflang spec expects every version to be submitted
 * on its own, not just referenced as an alternate of the English one. */
const entry = (
  enPath: string,
  esPath: string,
  priority: number,
  changeFrequency: Entry["changeFrequency"],
  lastModified: Date | null,
): Entry[] => {
  const languages = {
    en: absoluteUrl(enPath),
    es: absoluteUrl(esPath),
    "x-default": absoluteUrl(enPath),
  };
  return [enPath, esPath].map((path) => ({
    url: absoluteUrl(path),
    ...(lastModified && { lastModified }),
    changeFrequency,
    priority,
    alternates: { languages },
  }));
};

// Cached at build (cacheComponents' replacement for `force-static`): rendered
// per request, the sitemap risked cold-start 5xx right when Google fetched it,
// which broke Search Console's ingestion.
//
// Every <lastmod> is the day that page's content last changed, never the build
// time: a sitemap whose dates move on every deploy is one Google learns to
// ignore. A page with no such date (the download page follows releases, the
// flows and contact have no content date) leaves <lastmod> out.
const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  "use cache";
  cacheLife("max");

  // Calculators carry their last content review.
  const calcReviewed = new Date(CALC_LAST_REVIEWED);
  const calcEntries = CALC_IDS.flatMap((id) =>
    entry(ROUTES[id].en, ROUTES[id].es, 0.9, "monthly", calcReviewed),
  );

  // Docs carry the article's own `updatedAt` frontmatter when set, else the
  // last knowledge-base review.
  const docDates = getDocSlugs("en").map(
    (slug) =>
      [
        slug,
        new Date(getDoc("en", slug)?.meta.updatedAt ?? DOC_LAST_REVIEWED),
      ] as const,
  );
  const docEntries = docDates.flatMap(([slug, updated]) =>
    entry(`/docs/${slug}`, `/es/docs/${slug}`, 0.6, "monthly", updated),
  );

  // The exercise library carries the day its content last changed.
  const exercisesUpdated = new Date(EXERCISES_UPDATED_ON);
  const exerciseEntries = EXERCISE_CATALOG.flatMap(({ id }) =>
    entry(
      exercisePath(id, "en"),
      exercisePath(id, "es"),
      0.6,
      "monthly",
      exercisesUpdated,
    ),
  );

  const programsUpdated = new Date(PROGRAMS_UPDATED_ON);
  const programEntries = PROGRAM_PAGE_IDS.flatMap((id) =>
    entry(
      programPath(id, "en"),
      programPath(id, "es"),
      0.7,
      "monthly",
      programsUpdated,
    ),
  );

  // The food library: every food (staples and FNDDS) and every category
  // page, dated by the day the catalogue was last copied from the app.
  const foodsUpdated = new Date(FOODS_UPDATED_ON);
  const foodEntries = catalogFoods().flatMap(({ id }) =>
    entry(foodPath(id, "en"), foodPath(id, "es"), 0.5, "monthly", foodsUpdated),
  );
  // The packaged products (Open Food Facts) only once their pages are indexed.
  const packagedFoodEntries = PACKAGED_INDEXABLE
    ? packagedEntries().flatMap(({ row }) =>
        entry(
          packagedPath(row.code, "en"),
          packagedPath(row.code, "es"),
          0.3,
          "monthly",
          foodsUpdated,
        ),
      )
    : [];
  const foodCategoryEntries = FOOD_CATEGORIES.flatMap((category) =>
    Array.from(
      { length: categoryPages(foodsInCategory(category).length) },
      (_, i) =>
        entry(
          categoryPath(category, "en", i + 1),
          categoryPath(category, "es", i + 1),
          0.6,
          "monthly",
          foodsUpdated,
        ),
    ).flat(),
  );

  const legalUpdated = new Date(LEGAL_UPDATED_ON);
  const latest = (dates: Date[]) =>
    new Date(Math.max(...dates.map((date) => date.getTime())));
  const docsUpdated = latest(docDates.map(([, updated]) => updated));

  // An index changes when what it lists does; home shows a bit of everything.
  const sectionDates: Partial<Record<RouteId, Date>> = {
    home: latest([calcReviewed, docsUpdated]),
    tools: calcReviewed,
    docs: docsUpdated,
    exercises: exercisesUpdated,
    programs: programsUpdated,
    foods: foodsUpdated,
  };
  const sections: RouteId[] = [
    "home",
    "tools",
    "docs",
    "exercises",
    "programs",
    "foods",
    "download",
    "quiz",
    "roadmap",
  ];
  const staticEntries = sections.flatMap((id) =>
    entry(
      ROUTES[id].en,
      ROUTES[id].es,
      id === "home" ? 1 : 0.7,
      "weekly",
      sectionDates[id] ?? null,
    ),
  );

  const legal: RouteId[] = ["about", "contact", "privacy", "terms"];
  const legalEntries = legal.flatMap((id) =>
    entry(
      ROUTES[id].en,
      ROUTES[id].es,
      0.3,
      "yearly",
      id === "privacy" || id === "terms" ? legalUpdated : null,
    ),
  );

  return [
    ...staticEntries,
    ...calcEntries,
    ...docEntries,
    ...exerciseEntries,
    ...programEntries,
    ...foodCategoryEntries,
    ...foodEntries,
    ...packagedFoodEntries,
    ...legalEntries,
  ];
};

export default sitemap;
