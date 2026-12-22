import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FoodPanel, FoodPanelFromUrl } from "@/components/foods/FoodPanel";
import { OffCredit } from "@/components/foods/OffCredit";
import { ChevronRightIcon, DownloadIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container } from "@/components/shared/Container";
import { browseQuery, DEFAULT_BROWSE } from "@/lib/foods/browse";
import { packagedPath } from "@/lib/foods/library";
import { isComplete } from "@/lib/foods/packaged";
import {
  packagedId,
  packagedPageProduct,
  packagedPanel,
} from "@/lib/foods/packaged-view";
import { createT, type Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";
import { absoluteUrl } from "@/lib/utils";

/**
 * One packaged product sold in Mexico, from the Open Food Facts extract: its
 * name with the brand and the package's size under it, the same amount
 * picker, label and Copy as a catalogue food (`FoodPanel`, an unknown reading
 * "—"), Share with its card, the per-ml note for a drink, and the ODbL credit
 * linking the product's page on Open Food Facts. No product image: those are
 * CC BY-SA.
 */
export const PackagedArticle = ({
  code,
  locale,
}: {
  code: string;
  locale: Locale;
}) => {
  const row = packagedPageProduct(code);
  if (!row) notFound();

  const t = createT(locale);
  const indexPath = routePath("foods", locale);
  const listPath = `${indexPath}${browseQuery({ ...DEFAULT_BROWSE, source: "packaged" })}`;
  const path = packagedPath(code, locale);
  const panel = packagedPanel(row, locale);
  const id = packagedId(code);
  const unit = row.perMl ? "ml" : "g";
  const amount = (n: number | null, u = "g") =>
    n == null ? undefined : `${n} ${u}`;
  const details = [
    row.brand,
    row.quantity && t("foods.packaged.size", { quantity: row.quantity }),
  ].filter(Boolean);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "NutritionInformation",
      name: row.name,
      url: absoluteUrl(path),
      inLanguage: locale,
      servingSize: `100 ${unit}`,
      calories: amount(row.kcal, "kcal"),
      proteinContent: amount(row.proteinG),
      carbohydrateContent: amount(row.carbsG),
      fiberContent: amount(row.fiberG),
      sugarContent: amount(row.sugarsG),
      fatContent: amount(row.fatG),
      saturatedFatContent: amount(row.satFatG),
      sodiumContent: amount(row.sodiumMg, "mg"),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Metri", url: routePath("home", locale) },
        { name: t("foods.title"), url: indexPath },
        { name: t("foods.source.packaged"), url: listPath },
        { name: row.name, url: path },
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
              <Link href={listPath} className="text-ink-300 hover:text-ink-200">
                {t("foods.source.packaged")}
              </Link>
            </li>
          </ol>
        </nav>

        <p className="mt-6 font-mono text-xs tracking-wider text-accent uppercase">
          {t("foods.packaged.eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance [overflow-wrap:anywhere] text-ink-50 sm:text-4xl">
          {row.name}
        </h1>
        {details.length > 0 && (
          <p className="mt-2 text-lg [overflow-wrap:anywhere] text-ink-300">
            {details.join(" · ")}
          </p>
        )}
        <p className="mt-1 font-mono text-sm text-ink-400">
          {t("foods.packaged.barcode", { code })}
        </p>

        <div className="mt-4 space-y-1.5 text-base text-ink-300">
          <p>{t("foods.packaged.labelNote")}</p>
          {row.perMl && <p>{t("foods.packaged.perMl")}</p>}
          {!isComplete(row) && <p>{t("foods.packaged.partial")}</p>}
        </div>

        <div className="mt-8">
          {/* As on a catalogue food: the fallback is the panel at the
              product's default amount, so the HTML carries the label. */}
          <Suspense
            fallback={<FoodPanel food={panel} copySubject="packaged" />}
          >
            <FoodPanelFromUrl
              food={panel}
              share={{ id, path }}
              copySubject="packaged"
            />
          </Suspense>
        </div>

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

        <div className="mt-8 space-y-2 text-sm text-ink-400">
          <OffCredit t={t} code={code} className="text-sm text-ink-300" />
          <p>{t("foods.packaged.licence")}</p>
        </div>
        <p className="mt-3 text-xs text-ink-400">{t("docs.disclaimer")}</p>
      </article>
    </Container>
  );
};
