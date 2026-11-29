import { describe, expect, it } from "vitest";

import {
  GUIDE_LOCALES,
  guideSources,
  guideTags,
  taggedGuides,
} from "@/lib/docs/mdx-tags";

import { GLOSSARY } from "./data";

const sources = guideSources();
const ids = new Set(GLOSSARY.map((entry) => entry.id));
const terms = guideTags(sources, "Term", "id");

describe("glossary", () => {
  it("gives every term its own anchor", () => {
    expect(ids.size).toBe(GLOSSARY.length);
  });

  it.each(GUIDE_LOCALES)("links only guides that exist in %s", (locale) => {
    for (const entry of GLOSSARY)
      for (const slug of entry.related ?? [])
        expect(sources[locale][slug], `${entry.id} → ${slug}`).toBeDefined();
  });

  // A <Term> whose id has no entry lands on the glossary with nothing to flash.
  it.each(GUIDE_LOCALES)("backs every <Term> in %s", (locale) => {
    for (const [slug, used] of Object.entries(terms[locale]))
      for (const id of used)
        expect(ids.has(id), `${locale}/${slug}: ${id}`).toBe(true);
  });

  it("marks the same terms in both languages", () => {
    expect(taggedGuides(terms.es)).toEqual(taggedGuides(terms.en));
  });

  // Also proves the matcher still finds the tag.
  it("is linked from at least one guide", () => {
    expect(Object.values(terms.en).flat().length).toBeGreaterThan(0);
  });
});
