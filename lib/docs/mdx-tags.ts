import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { Locale } from "@/lib/i18n/config";

/**
 * The guides' MDX for the tests that hold a component tag to its rules
 * (`app-callouts.test.ts`, `nearby-links.test.ts`, the glossary's
 * `data.test.ts` for `<Term>`), read straight from disk so
 * a test sees exactly what the author wrote.
 */

const DIR = join(process.cwd(), "content/docs");

export const GUIDE_LOCALES = ["en", "es"] as const satisfies readonly Locale[];

type ByLocale<T> = Record<Locale, Record<string, T>>;

const perLocale = <T>(fn: (locale: Locale) => Record<string, T>) =>
  Object.fromEntries(
    GUIDE_LOCALES.map((locale) => [locale, fn(locale)]),
  ) as ByLocale<T>;

/** Every guide's source, by locale, then slug. */
export const guideSources = (): ByLocale<string> =>
  perLocale((locale) =>
    Object.fromEntries(
      readdirSync(join(DIR, locale))
        .filter((f) => f.endsWith(".mdx"))
        .map((f) => [
          f.replace(/\.mdx$/, ""),
          readFileSync(join(DIR, locale, f), "utf8"),
        ]),
    ),
  );

/**
 * Every `<tag … />` in each guide, in order, by locale, then slug: the value
 * of its `attr`, or the raw tag when it has none, so a malformed one fails as
 * unknown. `tag` and `attr` are code constants, never input.
 */
export const guideTags = (
  sources: ByLocale<string>,
  tag: string,
  attr: string,
): ByLocale<string[]> => {
  const tagRe = new RegExp(`<${tag}\\b[^>]*>`, "g");
  const attrRe = new RegExp(`\\b${attr}="([^"]*)"`);
  return perLocale((locale) =>
    Object.fromEntries(
      Object.entries(sources[locale]).map(([slug, source]) => [
        slug,
        [...source.matchAll(tagRe)].map(
          ([raw]) => attrRe.exec(raw)?.[1] ?? raw,
        ),
      ]),
    ),
  );
};

/** Only the guides that use the tag. Both languages place the same tags when
 * these are equal; a guide without the tag may be missing from one. */
export const taggedGuides = (
  tags: Record<string, string[]>,
): Record<string, string[]> =>
  Object.fromEntries(
    Object.entries(tags).filter(([, values]) => values.length > 0),
  );
