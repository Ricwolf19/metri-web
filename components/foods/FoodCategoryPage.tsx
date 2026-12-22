import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  FoodBrowser,
  FoodBrowserFromUrl,
} from "@/components/foods/FoodBrowser";
import { FoodList } from "@/components/foods/FoodList";
import { Pagination } from "@/components/library/Pagination";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { PageHero } from "@/components/shared/PageHero";
import { formatNumber } from "@/lib/foods/amount-text";
import { categoryCounts, foodName, foodsInCategory } from "@/lib/foods/catalog";
import {
  CATEGORY_PAGE_SIZE,
  categoryPages,
  categoryPath,
  FOOD_CATEGORY_KEY,
  foodPath,
  isFoodCategory,
} from "@/lib/foods/library";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { absoluteUrl } from "@/lib/utils";

/**
 * A category's foods, every one of them linked from HTML (`CATEGORY_PAGE_SIZE`
 * a page, a pager of real links): its staples first, then the FNDDS foods A
 * to Z, each with 100 g's numbers, in the library frame whose filter column
 * links every other category.
 */
export const FoodCategoryPage = ({
  category: raw,
  locale,
  page = 1,
}: {
  category: string;
  locale: Locale;
  page?: number;
}) => {
  if (!isFoodCategory(raw)) notFound();
  const category = raw;
  const t = createT(locale);
  const all = foodsInCategory(category);
  const total = categoryPages(all.length);
  if (page > total) notFound();
  const foods = all.slice(
    (page - 1) * CATEGORY_PAGE_SIZE,
    page * CATEGORY_PAGE_SIZE,
  );
  const name = t(FOOD_CATEGORY_KEY[category]);
  const indexPath = routePath("foods", locale);
  const rows = foods.map((f) => ({
    id: f.id,
    href: foodPath(f.id, locale),
    name: foodName(f, locale),
    kcal: f.kcal,
    proteinG: f.proteinG,
    carbsG: f.carbsG,
    fatG: f.fatG,
  }));

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name,
      numberOfItems: all.length,
      itemListElement: rows.map((row, i) => ({
        "@type": "ListItem",
        position: (page - 1) * CATEGORY_PAGE_SIZE + i + 1,
        name: row.name,
        url: absoluteUrl(row.href),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("foods.title"), url: indexPath },
        { name, url: categoryPath(category, locale) },
      ].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.url),
      })),
    },
  ];

  const list = (
    <div>
      <FoodList rows={rows} t={t} locale={locale} />
      <Pagination
        page={page}
        total={total}
        t={t}
        hrefFor={(n) => categoryPath(category, locale, n)}
        className="mt-6"
      />
    </div>
  );
  const counts = categoryCounts();

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        eyebrow={t("foods.title")}
        title={name}
        subtitle={t("foods.categorySubtitle", {
          n: formatNumber(all.length, locale, 0),
        })}
        compact
      />
      <Container className="max-w-7xl py-10 sm:py-14">
        {/* The fallback is this page's own list and its pager of links, so
            the HTML reaches every food of the shelf. */}
        <Suspense
          fallback={
            <FoodBrowser category={category} counts={counts}>
              {list}
            </FoodBrowser>
          }
        >
          <FoodBrowserFromUrl category={category} counts={counts}>
            {list}
          </FoodBrowserFromUrl>
        </Suspense>
        <p className="mt-12 text-sm text-ink-400">{t("foods.credit")}</p>
      </Container>
    </>
  );
};
