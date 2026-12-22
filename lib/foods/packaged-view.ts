import "server-only";

import type { Metadata } from "next";

import { createT, type Locale } from "@/lib/i18n/config";
import { pageTitle, socialMetadata } from "@/lib/seo/pages";

import { formatNumber } from "./amount-text";
import { PACKAGED_INDEXABLE, PACKAGED_SOURCE, packagedPath } from "./library";
import { type PackagedRow, packagedProduct } from "./packaged";
import { fold } from "./search";

/**
 * What the packaged products' pages (`/foods/p/<code>`) draw and say to
 * crawlers. The rows themselves come from `packaged.ts`; a page hands the
 * client only its own product's numbers (`packagedPanel`).
 */

/** The id a packaged product shares under, as the app logs it: `off:<code>`. */
export const PACKAGED_ID_PREFIX = "off:";

export const packagedId = (code: string): string =>
  `${PACKAGED_ID_PREFIX}${code}`;

/** The product behind `off:<code>`, or null for any other id. */
export const packagedById = (id: string): PackagedRow | null =>
  id.startsWith(PACKAGED_ID_PREFIX)
    ? packagedProduct(id.slice(PACKAGED_ID_PREFIX.length))
    : null;

/** The product a page's code names, or null: not canonical, not listed, or
 * (never in the extract) without its energy. */
export const packagedPageProduct = (code: string): PackagedRow | null => {
  const row = packagedProduct(code);
  return row && row.kcal != null ? row : null;
};

/** What a client panel needs of a product: per 100 g (a drink's 100 ml read
 * as grams), the package's serving when it states one, no portions. */
export const packagedPanel = (row: PackagedRow, locale: Locale) => ({
  name: row.name,
  per100: {
    kcal: row.kcal ?? 0,
    proteinG: row.proteinG,
    carbsG: row.carbsG,
    fatG: row.fatG,
    fiberG: row.fiberG,
    sugarsG: row.sugarsG,
    satFatG: row.satFatG,
    sodiumMg: row.sodiumMg,
  },
  servingG: row.servingG,
  portions: [],
  source: PACKAGED_SOURCE,
  sourceRecord: createT(locale)("foods.packaged.barcode", { code: row.code }),
});

/** One sample product, which Cache Components needs to validate the route at
 * build; every other renders on its first visit and is kept, so the build
 * never draws 15,000 pages. */
export const packagedStaticParams = () => [{ code: "7501055300075" }];

/** `noindex, follow` while `PACKAGED_INDEXABLE` is off: the links still count. */
export const PACKAGED_ROBOTS: Metadata["robots"] = PACKAGED_INDEXABLE
  ? undefined
  : { index: false, follow: true };

/** A product page's title, description, alternates, robots and social tags
 * (never the query). */
export const packagedMetadata = (code: string, locale: Locale): Metadata => {
  const row = packagedPageProduct(code);
  if (!row) return {};
  const t = createT(locale);
  // The brand after the name unless the name already says it (as the app's
  // `packagedFoodName` reads it).
  const name =
    row.brand && !fold(row.name).includes(fold(row.brand))
      ? `${row.name} (${row.brand})`
      : row.name;
  const title = t("foods.packaged.pageTitle", { name });
  const description = t("foods.packaged.pageDescription", {
    name,
    unit: row.perMl ? "ml" : "g",
    kcal: formatNumber(row.kcal ?? 0, locale, 0),
  });
  const path = packagedPath(code, locale);
  return {
    title: pageTitle(title),
    description,
    robots: PACKAGED_ROBOTS,
    alternates: {
      canonical: path,
      languages: {
        en: packagedPath(code, "en"),
        es: packagedPath(code, "es"),
        "x-default": packagedPath(code, "en"),
      },
    },
    ...socialMetadata({ path, locale, title, description, type: "article" }),
  };
};
