import type { Metadata } from "next";

import { intlLocale, type Locale, translate } from "@/lib/i18n/config";
import { metaAlternates, type RouteId, ROUTES } from "@/lib/i18n/routes";
import { QUIZ_MAX_LEVEL } from "@/lib/quiz/areas";
import { QUIZ_LENGTH, QUIZ_MINUTES } from "@/lib/quiz/engine";
import { DIAGNOSTIC_MINUTES, QUESTIONS } from "@/lib/roadmap/diagnostic";
import { FOOD_COUNT } from "@/lib/foods/library";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import { absoluteUrl } from "@/lib/utils";

/** Section pages with their own Open Graph card. */
export type SectionId =
  | "tools"
  | "docs"
  | "exercises"
  | "programs"
  | "foods"
  | "download"
  | "contact"
  | "quiz"
  | "roadmap";

type SectionCopy = { title: string; description: string; eyebrow: string };

const COPY: Record<
  Exclude<
    SectionId,
    "contact" | "quiz" | "roadmap" | "exercises" | "programs" | "foods"
  >,
  Record<Locale, SectionCopy>
> = {
  tools: {
    en: {
      title: "Free Fitness Calculators",
      description:
        "Free fitness calculators: 1RM, TDEE, macros, body fat, BMI, FFMI, hydration and barbell plates. The same formulas as the Metri app, instantly in your browser.",
      eyebrow: "Calculators",
    },
    es: {
      title: "Calculadoras de fitness gratis",
      description:
        "Calculadoras de fitness gratis: 1RM, TDEE, macros, grasa corporal, IMC, FFMI, hidratación y discos de barra. Las mismas fórmulas que la app Metri, al instante.",
      eyebrow: "Calculadoras",
    },
  },
  docs: {
    en: {
      title: "Knowledge Base",
      description:
        "Evidence-based guides on nutrition, training and recovery, written for lifters, not clickbait.",
      eyebrow: "Docs",
    },
    es: {
      title: "Base de conocimiento",
      description:
        "Guías basadas en evidencia sobre nutrición, entrenamiento y recuperación, escritas para lifters, no clickbait.",
      eyebrow: "Docs",
    },
  },
  download: {
    en: {
      title: "Download the Metri app",
      description:
        "Download the Metri beta for Android: a free, open-source, offline-first workout tracker. Direct APK with version, release notes and SHA-256 checksum; iOS coming soon.",
      eyebrow: "Android · open source",
    },
    es: {
      title: "Descarga la app de Metri",
      description:
        "Descarga la beta de Metri para Android: un registro de entrenamientos gratis, de código abierto y sin conexión primero. APK directo con versión, notas y checksum SHA-256; iOS próximamente.",
      eyebrow: "Android · código abierto",
    },
  },
};

/** Title, description and card eyebrow of a section page, per locale. */
export const sectionCopy = (id: SectionId, locale: Locale): SectionCopy => {
  if (id === "contact")
    return {
      title: translate(locale, "contact.title"),
      description: translate(locale, "contact.subtitle"),
      eyebrow: translate(locale, "nav.contact"),
    };
  // The counts come from the flows themselves, so the copy follows them.
  if (id === "quiz") {
    const vars = { n: QUIZ_LENGTH, min: QUIZ_MINUTES, levels: QUIZ_MAX_LEVEL };
    return {
      title: translate(locale, "quiz.title"),
      description: translate(locale, "quiz.seoDescription", vars),
      eyebrow: translate(locale, "quiz.eyebrow", vars),
    };
  }
  if (id === "exercises") {
    const vars = { n: EXERCISE_CATALOG.length };
    return {
      title: translate(locale, "exercises.title"),
      description: translate(locale, "exercises.seoDescription", vars),
      eyebrow: translate(locale, "exercises.eyebrow"),
    };
  }
  if (id === "programs")
    return {
      title: translate(locale, "programs.title"),
      description: translate(locale, "programs.seoDescription"),
      eyebrow: translate(locale, "programs.eyebrow"),
    };
  if (id === "foods") {
    const vars = { n: FOOD_COUNT.toLocaleString(intlLocale(locale)) };
    return {
      title: translate(locale, "foods.title"),
      description: translate(locale, "foods.seoDescription", vars),
      eyebrow: translate(locale, "foods.eyebrow"),
    };
  }
  if (id === "roadmap") {
    const vars = { n: QUESTIONS.length, min: DIAGNOSTIC_MINUTES };
    return {
      title: translate(locale, "roadmap.title"),
      description: translate(locale, "roadmap.seoDescription", vars),
      eyebrow: translate(locale, "roadmap.eyebrow", vars),
    };
  }
  return COPY[id][locale];
};

/**
 * A page's `<title>`. The root layout's template appends " · Metri", so a
 * title that already names Metri ("About Metri", "Download the Metri app")
 * skips it instead of reading "… Metri · Metri".
 */
export const pageTitle = (title: string): Metadata["title"] =>
  /\bMetri\b/.test(title) ? { absolute: title } : title;

/**
 * Open Graph and X tags in a page's own words, at its own URL. A page that
 * sets none inherits the root layout's (the home page's title, description
 * and `og:url`), so a shared guide, calculator or legal page would preview as
 * the landing page. The card image still comes from the segment's
 * `opengraph-image.tsx`.
 */
export const socialMetadata = ({
  path,
  locale,
  title,
  description,
  type = "website",
}: {
  path: string;
  locale: Locale;
  title: string;
  description: string;
  type?: "website" | "article";
}): Pick<Metadata, "openGraph" | "twitter"> => ({
  openGraph: {
    type,
    siteName: "Metri",
    url: absoluteUrl(path),
    title,
    description,
    locale: locale === "es" ? "es_MX" : "en_US",
  },
  twitter: { card: "summary_large_image", title, description },
});

/**
 * Metadata of a page in `ROUTES`: its title and description, its own
 * canonical and hreflang alternates, and the social tags at that same URL,
 * so the canonical and `og:url` come from one route and never disagree.
 */
export const routeMetadata = ({
  id,
  locale,
  title,
  description,
}: {
  id: RouteId;
  locale: Locale;
  title: string;
  description: string;
}): Metadata => ({
  title: pageTitle(title),
  description,
  alternates: metaAlternates(id, locale),
  ...socialMetadata({ path: ROUTES[id][locale], locale, title, description }),
});

/**
 * Metadata of a section page: title, description, alternates and the social
 * tags, so a shared link carries the page's own words instead of the root
 * layout's. The card image comes from the segment's `opengraph-image.tsx`
 * (or `openGraph.images` where the card is dynamic, as on the quiz).
 */
export const sectionMetadata = (id: SectionId, locale: Locale): Metadata => {
  const { title, description } = sectionCopy(id, locale);
  return routeMetadata({ id, locale, title, description });
};
