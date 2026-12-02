import { describe, expect, it } from "vitest";

import { isNearbyPlace } from "@/lib/nearby";

import {
  GUIDE_LOCALES,
  guideSources,
  guideTags,
  taggedGuides,
} from "./mdx-tags";

const sources = guideSources();
const byLocale = guideTags(sources, "NearbyLinks", "place");

describe("NearbyLinks in the guides", () => {
  it.each(GUIDE_LOCALES)("names only known places in %s", (locale) => {
    for (const [slug, places] of Object.entries(byLocale[locale]))
      for (const place of places)
        expect(isNearbyPlace(place), `${locale}/${slug}: ${place}`).toBe(true);
  });

  it("places the same places in both languages", () => {
    expect(taggedGuides(byLocale.es)).toEqual(taggedGuides(byLocale.en));
  });

  // A guide may point out more than once only where it ends two sections in
  // different errands (training-at-home: buying the kit, finding a gym).
  it.each(GUIDE_LOCALES)("names a place once per guide in %s", (locale) => {
    for (const [slug, places] of Object.entries(byLocale[locale]))
      expect(new Set(places).size, `${locale}/${slug}`).toBe(places.length);
  });

  it.each(GUIDE_LOCALES)("keeps to one per section in %s", (locale) => {
    for (const [slug, source] of Object.entries(sources[locale]))
      for (const section of source.split(/^## /m))
        expect(
          section.match(/<NearbyLinks\b/g)?.length ?? 0,
          `${locale}/${slug}: ${section.split("\n")[0]}`,
        ).toBeLessThanOrEqual(1);
  });

  // Two boxes pointing out of the guide in one section is one too many.
  it.each(GUIDE_LOCALES)(
    "never shares a section with an AppCallout in %s",
    (locale) => {
      for (const [slug, source] of Object.entries(sources[locale]))
        for (const section of source.split(/^## /m))
          expect(
            /<NearbyLinks\b/.test(section) && /<AppCallout\b/.test(section),
            `${locale}/${slug}: ${section.split("\n")[0]}`,
          ).toBe(false);
    },
  );

  // Also proves the matcher still finds the tag.
  it("is used by at least one guide", () => {
    expect(Object.values(byLocale.en).flat().length).toBeGreaterThan(0);
  });
});
