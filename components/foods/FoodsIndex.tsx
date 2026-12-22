import Link from "next/link";
import { Suspense } from "react";

import {
  FoodBrowser,
  FoodBrowserFromUrl,
} from "@/components/foods/FoodBrowser";
import { FoodList } from "@/components/foods/FoodList";
import { OffCredit } from "@/components/foods/OffCredit";
import { ChevronRightIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { PageHero } from "@/components/shared/PageHero";
import { formatNumber } from "@/lib/foods/amount-text";
import {
  categoryCounts,
  foodName,
  foodsInCategory,
  staplesIn,
} from "@/lib/foods/catalog";
import {
  categoryPath,
  categorySectionId,
  FOOD_CATEGORIES,
  FOOD_CATEGORY_KEY,
  FOOD_COUNT,
  foodPath,
} from "@/lib/foods/library";
import { packagedCount } from "@/lib/foods/packaged";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { absoluteUrl } from "@/lib/utils";

/**
 * The food library's index: the library frame (`FoodBrowser`) around the
 * eight categories in the app's order, each with its staples and a link to
 * every one of its foods (the category pages), so every food page is linked
 * from HTML. A search, a sort or "staples only" swaps them for a browse.
 */
export const FoodsIndex = ({ locale }: { locale: Locale }) => {
  const t = createT(locale);
  const sections = FOOD_CATEGORIES.map((category) => ({
    category,
    count: foodsInCategory(category).length,
    rows: staplesIn(category).map((f) => ({
      id: f.id,
      href: foodPath(f.id, locale),
      name: foodName(f, locale),
      kcal: f.kcal,
      proteinG: f.proteinG,
      carbsG: f.carbsG,
      fatG: f.fatG,
    })),
  }));

  const counts = categoryCounts();
  const packaged = packagedCount();
  const staples = (
    <div className="space-y-8">
      {sections.map((s) => (
        <section
          key={s.category}
          id={categorySectionId(s.category)}
          className="scroll-mt-24"
        >
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 className="flex min-w-0 items-baseline gap-2 text-base font-semibold text-ink-50">
              <span className="truncate">
                {t(FOOD_CATEGORY_KEY[s.category])}
              </span>
              <span className="hidden shrink-0 font-mono text-xs font-normal text-ink-500 sm:inline">
                {t("foods.staples")} · {s.rows.length}
              </span>
            </h2>
            <Link
              href={categoryPath(s.category, locale)}
              className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              {t("foods.seeAll", {
                n: formatNumber(s.count, locale, 0),
              })}
              <ChevronRightIcon size={14} />
            </Link>
          </div>
          <div className="mt-2.5">
            <FoodList rows={s.rows} t={t} locale={locale} />
          </div>
        </section>
      ))}
    </div>
  );

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: t("foods.title"),
      numberOfItems: FOOD_CATEGORIES.length,
      itemListElement: sections.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t(FOOD_CATEGORY_KEY[s.category]),
        url: absoluteUrl(categoryPath(s.category, locale)),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("foods.title"), url: routePath("foods", locale) },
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
        eyebrow={t("foods.eyebrow")}
        title={t("foods.title")}
        subtitle={t("foods.subtitle", {
          n: formatNumber(FOOD_COUNT, locale, 0),
        })}
        compact
        share
      />
      <Container className="max-w-7xl py-10 sm:py-14">
        {/* Suspense isolates `useSearchParams` (a shared `?q=`, `?sort=`,
            `?staples=1`); the fallback is the same frame around the
            staples, so the page stays prerendered and links every category. */}
        <Suspense
          fallback={
            <FoodBrowser
              category={null}
              counts={counts}
              packagedCount={packaged}
            >
              {staples}
            </FoodBrowser>
          }
        >
          <FoodBrowserFromUrl
            category={null}
            counts={counts}
            packagedCount={packaged}
          >
            {staples}
          </FoodBrowserFromUrl>
        </Suspense>

        <div className="mt-12 text-sm text-ink-400">
          <p>{t("foods.credit")}</p>
          <p className="mt-2">
            {t("foods.packaged.indexLicence")}{" "}
            <OffCredit t={t} className="text-sm" />
          </p>
        </div>
      </Container>
    </>
  );
};
