import "server-only";

import { getAllDocs } from "@/lib/docs";
import type { Locale } from "@/lib/i18n/config";
import { CALC_IDS, routePath } from "@/lib/i18n/routes";
import { calcCard, docCard, exerciseCard } from "@/lib/og/cards";
import type { OgCard } from "@/lib/og/render";
import type {
  HashtagTopic,
  PieceKind,
  SocialPiece,
} from "@/lib/social/compose";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import { exercisePath } from "@/lib/training/library";
import { absoluteUrl } from "@/lib/utils";

/** The guide the landing leads with, first in the composer too. */
export const LEAD_GUIDE = "why-training-matters";

/** A page's words come from its Open Graph card, so a post and the page's
 * share preview say the same thing. */
const piece = (
  kind: PieceKind,
  id: string,
  topic: HashtagTopic,
  card: (locale: Locale) => OgCard | null,
  path: (locale: Locale) => string,
): SocialPiece | null => {
  const copy = (locale: Locale) => {
    const c = card(locale);
    return c
      ? {
          title: c.title,
          description: c.description ?? "",
          url: absoluteUrl(path(locale)),
        }
      : null;
  };
  const en = copy("en");
  return en ? { kind, id, topic, en, es: copy("es") } : null;
};

const present = (p: SocialPiece | null): p is SocialPiece => p !== null;

/** Every guide (the lead one first), calculator and exercise the composer
 * can turn into a post, in English and Spanish. */
export const readSocialPieces = (): SocialPiece[] => {
  const docs = getAllDocs("en");
  const ordered = [
    ...docs.filter((d) => d.slug === LEAD_GUIDE),
    ...docs.filter((d) => d.slug !== LEAD_GUIDE),
  ];
  const guides = ordered.map((doc) =>
    piece(
      "guide",
      doc.slug,
      doc.category,
      (locale) => docCard(doc.slug, locale),
      (locale) => `${routePath("docs", locale)}/${doc.slug}`,
    ),
  );
  const calcs = CALC_IDS.map((id) =>
    piece(
      "calc",
      id,
      "calculators",
      (locale) => calcCard(id, locale),
      (locale) => routePath(id, locale),
    ),
  );
  const exercises = EXERCISE_CATALOG.map(({ id }) =>
    piece(
      "exercise",
      id,
      "training",
      (locale) => exerciseCard(id, locale),
      (locale) => exercisePath(id, locale),
    ),
  );
  return [...guides, ...calcs, ...exercises].filter(present);
};
