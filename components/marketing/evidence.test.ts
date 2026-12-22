import { describe, expect, it } from "vitest";

import { getDoc, getToc } from "@/lib/docs";
import type { Locale } from "@/lib/i18n/config";

import { MYTHS, WHY_TRAIN_SLUG } from "./evidence";

const LOCALES: Locale[] = ["en", "es"];

const headingIds = (locale: Locale, slug: string) => {
  const doc = getDoc(locale, slug);
  if (!doc) throw new Error(`no ${locale} guide ${slug}`);
  return getToc(doc.content).map((h) => h.id);
};

describe("evidence links", () => {
  it.each(LOCALES)("every myth names a %s heading", (locale) => {
    for (const { id, anchor } of MYTHS) {
      expect(headingIds(locale, anchor.slug), id).toContain(anchor.id[locale]);
    }
  });

  it.each(LOCALES)("the hero's guide exists in %s", (locale) => {
    expect(getDoc(locale, WHY_TRAIN_SLUG)).toBeTruthy();
  });
});
