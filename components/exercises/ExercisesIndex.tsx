import { Suspense } from "react";

import {
  ExerciseBrowser,
  ExerciseBrowserFromUrl,
  type ExerciseRow,
} from "@/components/exercises/ExerciseBrowser";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { PageHero } from "@/components/shared/PageHero";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import {
  exerciseName,
  exercisePath,
  restSeconds,
} from "@/lib/training/library";
import { absoluteUrl } from "@/lib/utils";

/** The exercise library's index: header, then the searchable list. */
export const ExercisesIndex = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  const other: Locale = locale === "en" ? "es" : "en";
  const rows: ExerciseRow[] = EXERCISE_CATALOG.map((e) => ({
    id: e.id,
    href: exercisePath(e.id, locale),
    name: exerciseName(e.id, locale),
    altName: exerciseName(e.id, other),
    category: e.category,
    primary: e.primaryMuscles,
    equipment: e.equipment,
    rest: restSeconds(e.id),
  }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t("exercises.title"),
      numberOfItems: rows.length,
      itemListElement: rows.map((row, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: row.name,
        url: absoluteUrl(row.href),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("exercises.title"), url: routePath("exercises", locale) },
      ].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.url),
      })),
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        eyebrow={t("exercises.eyebrow")}
        title={t("exercises.title")}
        subtitle={t("exercises.subtitle", { n: rows.length })}
        compact
        share
      />
      <Container className="max-w-7xl py-10 sm:py-14">
        {/* Suspense isolates `useSearchParams` (shared filters) so the page
            stays statically prerendered; the fallback is the same list,
            unfiltered, so the HTML carries a link to every exercise. */}
        <Suspense fallback={<ExerciseBrowser rows={rows} />}>
          <ExerciseBrowserFromUrl rows={rows} />
        </Suspense>
      </Container>
    </>
  );
};
