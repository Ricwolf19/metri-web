import { describe, expect, it } from "vitest";

import { APP_FEATURES, isAppFeature } from "@/lib/app-features";

import {
  GUIDE_LOCALES,
  guideSources,
  guideTags,
  taggedGuides,
} from "./mdx-tags";

const sources = guideSources();
const byLocale = guideTags(sources, "AppCallout", "feature");

describe("AppCallout in the guides", () => {
  it.each(GUIDE_LOCALES)("names only known app features in %s", (locale) => {
    for (const [slug, features] of Object.entries(byLocale[locale]))
      for (const feature of features)
        expect(isAppFeature(feature), `${locale}/${slug}: ${feature}`).toBe(
          true,
        );
  });

  it("places the same features in both languages", () => {
    expect(taggedGuides(byLocale.es)).toEqual(taggedGuides(byLocale.en));
  });

  // One per guide; a second only for a different feature.
  it.each(GUIDE_LOCALES)(
    "keeps to two per guide, each a different feature, in %s",
    (locale) => {
      for (const [slug, features] of Object.entries(byLocale[locale])) {
        expect(features.length, `${locale}/${slug}`).toBeLessThanOrEqual(2);
        expect(new Set(features).size, `${locale}/${slug}`).toBe(
          features.length,
        );
      }
    },
  );

  // The `app` tint is AppCallout's own; a hand-written one skips its copy.
  it.each(GUIDE_LOCALES)("never hand-writes an app Callout in %s", (locale) => {
    for (const [slug, source] of Object.entries(sources[locale]))
      expect(source, `${locale}/${slug}`).not.toMatch(
        /<Callout\b[^>]*\btype="app"/,
      );
  });

  // Also proves the matcher still finds the tag.
  it("gives every app feature a guide", () => {
    const used = new Set(Object.values(byLocale.en).flat());
    for (const feature of APP_FEATURES)
      expect(used.has(feature), feature).toBe(true);
  });
});
