import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  BookIcon,
  CalculatorIcon,
  ChevronRightIcon,
  DownloadIcon,
  ExternalLinkIcon,
} from "@/components/icons";
import { FoodList } from "@/components/foods/FoodList";
import { FoodPanel, FoodPanelFromUrl } from "@/components/foods/FoodPanel";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { linkChipClass } from "@/components/ui/chip";
import { CALC_CONTENT } from "@/lib/calculators/content";
import { getDoc } from "@/lib/docs";
import { foodTitle } from "@/lib/foods/amounts";
import { catalogFood, foodName, relatedFoods } from "@/lib/foods/catalog";
import {
  categoryPath,
  fdcUrl,
  FOOD_CATEGORY_KEY,
  foodLinks,
  foodPath,
} from "@/lib/foods/library";
import { panelFood } from "@/lib/foods/view";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { absoluteUrl } from "@/lib/utils";

/**
 * One food of the library, as the app's food card has it: the name and its
 * variant, its shelf, the amount picker with the four headline numbers, the
 * nutrition label and the energy split (`FoodPanel`), then the foods beside
 * it, the guides and calculators to read next, what the app does with food,
 * and the USDA credit with the food's own record.
 */
export const FoodArticle = ({ id, locale }: { id: string; locale: Locale }) => {
  const food = catalogFood(id);
  if (!food) notFound();

  const t = createT(locale);
  const name = foodName(food, locale);
  const title = foodTitle(name);
  const category = t(FOOD_CATEGORY_KEY[food.category]);
  const indexPath = routePath("foods", locale);
  const path = foodPath(id, locale);
  const panel = panelFood(food, locale);
  const related = relatedFoods(food);
  const links = foodLinks(food.category);
  const guides = links.docs.flatMap((slug) => {
    const doc = getDoc(locale, slug);
    return doc ? [{ slug, title: doc.meta.title }] : [];
  });
  const g = (n: number | null) => (n == null ? undefined : `${n} g`);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "NutritionInformation",
      name,
      url: absoluteUrl(path),
      inLanguage: locale,
      servingSize: "100 g",
      calories: `${food.kcal} kcal`,
      proteinContent: g(food.proteinG),
      carbohydrateContent: g(food.carbsG),
      fiberContent: g(food.fiberG),
      sugarContent: g(food.sugarsG),
      fatContent: g(food.fatG),
      saturatedFatContent: g(food.satFatG),
      sodiumContent: food.sodiumMg == null ? undefined : `${food.sodiumMg} mg`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("foods.title"), url: indexPath },
        { name: category, url: categoryPath(food.category, locale) },
        { name, url: path },
      ].map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.url),
      })),
    },
  ];

  return (
    <Container className="py-12">
      <JsonLd data={jsonLd} />
      <article className="mx-auto max-w-3xl">
        <nav aria-label={t("common.breadcrumb")}>
          <ol className="flex min-w-0 items-center gap-1.5 text-sm text-ink-400">
            <li className="shrink-0">
              <Link href={indexPath} className="hover:text-ink-200">
                {t("foods.title")}
              </Link>
            </li>
            <li aria-hidden className="shrink-0">
              <ChevronRightIcon size={14} />
            </li>
            <li className="min-w-0 truncate">
              <Link
                href={categoryPath(food.category, locale)}
                className="text-ink-300 hover:text-ink-200"
              >
                {category}
              </Link>
            </li>
          </ol>
        </nav>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance [overflow-wrap:anywhere] text-ink-50 sm:text-4xl">
          {title.name}
          {title.variant && (
            <span className="mt-1 block text-xl font-medium text-ink-300 sm:text-2xl">
              ({title.variant})
            </span>
          )}
        </h1>
        <p className="mt-3 text-base text-ink-300">{t("foods.rawNote")}</p>

        <div className="mt-8">
          {/* `useSearchParams` stays inside the Suspense; the fallback is the
              same panel at the food's default amount, so the HTML carries the
              whole label. */}
          <Suspense fallback={<FoodPanel food={panel} copySubject="catalog" />}>
            <FoodPanelFromUrl
              food={panel}
              share={{ id, path }}
              copySubject="catalog"
            />
          </Suspense>
        </div>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-ink-50">
              {t("foods.related")}
            </h2>
            <div className="mt-4">
              <FoodList
                rows={related.map((f) => ({
                  id: f.id,
                  href: foodPath(f.id, locale),
                  name: foodName(f, locale),
                  kcal: f.kcal,
                  proteinG: f.proteinG,
                  carbsG: f.carbsG,
                  fatG: f.fatG,
                }))}
                t={t}
                locale={locale}
              />
            </div>
            <Link
              href={categoryPath(food.category, locale)}
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              {category}
              <ChevronRightIcon size={14} />
            </Link>
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-xl font-bold text-ink-50">
            {t("foods.readNext")}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {guides.map((guide) => (
              <li key={guide.slug} className="max-w-full">
                <Link
                  href={`${routePath("docs", locale)}/${guide.slug}`}
                  className={linkChipClass}
                >
                  <BookIcon size={13} className="shrink-0 text-ink-400" />
                  <span className="truncate">{guide.title}</span>
                </Link>
              </li>
            ))}
            {links.calcs.map((calc) => (
              <li key={calc} className="max-w-full">
                <Link href={routePath(calc, locale)} className={linkChipClass}>
                  <CalculatorIcon size={13} className="shrink-0 text-ink-400" />
                  <span className="truncate">
                    {CALC_CONTENT[calc][locale].h1}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-12 flex flex-col items-start gap-4 rounded-card border border-ink-600 bg-ink-850 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-ink-200">{t("app.feature.food")}</p>
          <Link
            href={routePath("download", locale)}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            <DownloadIcon size={15} />
            {t("foods.getApp")}
          </Link>
        </div>

        <p className="mt-8 text-sm text-ink-400">
          {t("foods.credit")}{" "}
          <a
            href={fdcUrl(food.fdcId)}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1 font-mono text-ink-300 underline-offset-2 hover:text-ink-100 hover:underline"
          >
            {t("foods.sourceRecord", { id: food.fdcId })}
            <ExternalLinkIcon size={12} />
          </a>
        </p>
        <p className="mt-3 text-xs text-ink-400">{t("docs.disclaimer")}</p>
      </article>
    </Container>
  );
};
