import { describe, expect, it } from "vitest";

import { ROUTES } from "@/lib/i18n/routes";

import { GUIDE_LOCALES, guideSources } from "./mdx-tags";
import { DOC_SOURCES, HEALTH_DOCS } from "./sources";

const sources = guideSources();

/** Every site path a guide links, without its `#section`. */
const linkedPaths = (source: string): string[] =>
  [...source.matchAll(/\]\((\/[^)#\s]*)[^)]*\)/g)].map(([, path]) => path);

describe("links in the guides", () => {
  it.each(GUIDE_LOCALES)(
    "open a guide or a page of the site in %s",
    (locale) => {
      const pages = new Set(
        Object.values(ROUTES).map((paths) => paths[locale]),
      );
      const guides = `${ROUTES.docs[locale]}/`;
      for (const [slug, source] of Object.entries(sources[locale]))
        for (const path of linkedPaths(source))
          expect(
            pages.has(path) ||
              (path.startsWith(guides) &&
                path.slice(guides.length) in sources[locale]),
            `${locale}/${slug} → ${path}`,
          ).toBe(true);
    },
  );

  it("go to the same guides in both languages", () => {
    const linked = (locale: "en" | "es") =>
      Object.fromEntries(
        Object.entries(sources[locale]).map(([slug, source]) => [
          slug,
          [
            ...new Set(
              linkedPaths(source).flatMap((path) =>
                path.startsWith(`${ROUTES.docs[locale]}/`)
                  ? [path.split("/").at(-1)]
                  : [],
              ),
            ),
          ].sort(),
        ]),
      );
    expect(linked("es")).toEqual(linked("en"));
  });
});

describe("a guide's citations", () => {
  it("belong to a guide that exists", () => {
    for (const slug of [...Object.keys(DOC_SOURCES), ...HEALTH_DOCS])
      for (const locale of GUIDE_LOCALES)
        expect(sources[locale][slug], `${locale}/${slug}`).toBeDefined();
  });
});
