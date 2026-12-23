import { describe, expect, it } from "vitest";

import { CALC_IDS, ROUTES, type RouteId } from "@/lib/i18n/routes";
import { absoluteUrl } from "@/lib/utils";

import {
  pageTitle,
  routeMetadata,
  sectionCopy,
  sectionMetadata,
  type SectionId,
  socialMetadata,
} from "./pages";

/**
 * A shared link must preview as the page it points at: its own words at its
 * own URL. A page without social tags inherits the home page's title,
 * description and `og:url`, and a canonical that disagrees with `og:url`
 * points Google and the share card at two different pages.
 */

const LOCALES = ["en", "es"] as const;
const SECTIONS: SectionId[] = [
  "tools",
  "docs",
  "exercises",
  "programs",
  "download",
  "contact",
  "quiz",
  "roadmap",
];
const ROUTED: RouteId[] = ["about", "privacy", "terms", ...CALC_IDS];

describe("pageTitle", () => {
  it("lets the root template add the brand to a plain title", () => {
    expect(pageTitle("Knowledge Base")).toBe("Knowledge Base");
    expect(pageTitle("What metrifitness.com is")).toBe(
      "What metrifitness.com is",
    );
  });

  it("never repeats the brand when the title already names it", () => {
    expect(pageTitle("About Metri")).toEqual({ absolute: "About Metri" });
    expect(pageTitle("Descarga la app de Metri")).toEqual({
      absolute: "Descarga la app de Metri",
    });
  });
});

describe("socialMetadata", () => {
  it("puts the page's own words at its own URL, in its language", () => {
    expect(
      socialMetadata({
        path: "/es/docs/protein",
        locale: "es",
        title: "Proteína",
        description: "Cuánta comer.",
        type: "article",
      }),
    ).toEqual({
      openGraph: {
        type: "article",
        siteName: "Metri",
        url: absoluteUrl("/es/docs/protein"),
        title: "Proteína",
        description: "Cuánta comer.",
        locale: "es_MX",
      },
      twitter: {
        card: "summary_large_image",
        title: "Proteína",
        description: "Cuánta comer.",
      },
    });
  });

  it("is a website in English unless told otherwise", () => {
    const { openGraph } = socialMetadata({
      path: "/about",
      locale: "en",
      title: "About",
      description: "Why Metri.",
    });
    expect(openGraph).toMatchObject({ type: "website", locale: "en_US" });
  });
});

describe.each(LOCALES)("routeMetadata (%s)", (locale) => {
  it.each(ROUTED)("%s: canonical and og:url are the same page", (id) => {
    const meta = routeMetadata({
      id,
      locale,
      title: "Title",
      description: "Description",
    });
    const path = ROUTES[id][locale];
    expect(meta).toMatchObject({
      title: "Title",
      description: "Description",
      alternates: { canonical: path },
      openGraph: { url: absoluteUrl(path), title: "Title" },
      twitter: { title: "Title", description: "Description" },
    });
  });
});

describe.each(LOCALES)("sectionMetadata (%s)", (locale) => {
  it.each(SECTIONS)("%s: its own card, the site named in its title", (id) => {
    const { title, description } = sectionCopy(id, locale);
    const path = ROUTES[id][locale];
    expect(sectionMetadata(id, locale)).toEqual({
      title: pageTitle(title),
      description,
      alternates: {
        canonical: path,
        languages: {
          en: ROUTES[id].en,
          es: ROUTES[id].es,
          "x-default": ROUTES[id].en,
        },
      },
      openGraph: {
        type: "website",
        siteName: "Metri",
        url: absoluteUrl(path),
        title,
        description,
        locale: locale === "es" ? "es_MX" : "en_US",
      },
      twitter: { card: "summary_large_image", title, description },
    });
  });
});
