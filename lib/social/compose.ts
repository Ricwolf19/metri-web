import type { Locale } from "@/lib/i18n/config";
import {
  type Destination,
  postLength,
  taggedUrl,
} from "@/lib/social/destinations";

/**
 * A page turned into a post for one channel, in one language: the words the
 * composer starts from before a person edits them. Pure, so the client
 * composer and the tests build the same caption.
 */

export type PieceKind = "guide" | "calc" | "exercise";

/** Where the hashtags come from: a guide's category, or the kind's own. */
export type HashtagTopic =
  | "getting-started"
  | "calculators"
  | "nutrition"
  | "training"
  | "recovery"
  | "supplements"
  | "progress"
  | "glossary";

type PieceCopy = { title: string; description: string; url: string };

export type SocialPiece = {
  kind: PieceKind;
  /** The guide's slug, the calculator's or the exercise's id. */
  id: string;
  topic: HashtagTopic;
  en: PieceCopy;
  /** Null when the page has no Spanish twin. */
  es: PieceCopy | null;
};

/** A handful of plain, searched tags per topic, most specific first: a
 * channel takes as many as its `hashtags` allows. */
const HASHTAGS: Record<HashtagTopic, Record<Locale, string[]>> = {
  "getting-started": {
    en: ["#fitness", "#healthylifestyle", "#workout", "#gym"],
    es: ["#fitness", "#vidasaludable", "#ejercicio", "#gym"],
  },
  calculators: {
    en: ["#fitnesstips", "#nutrition", "#fitness", "#gym"],
    es: ["#consejosfitness", "#nutricion", "#fitness", "#gym"],
  },
  nutrition: {
    en: ["#nutrition", "#healthyeating", "#fitness", "#gym"],
    es: ["#nutricion", "#alimentacionsaludable", "#fitness", "#gym"],
  },
  training: {
    en: ["#strengthtraining", "#workout", "#fitness", "#gym"],
    es: ["#entrenamiento", "#ejercicio", "#fitness", "#gym"],
  },
  recovery: {
    en: ["#recovery", "#sleep", "#fitness", "#gym"],
    es: ["#recuperacion", "#descanso", "#fitness", "#gym"],
  },
  supplements: {
    en: ["#supplements", "#nutrition", "#fitness", "#gym"],
    es: ["#suplementos", "#nutricion", "#fitness", "#gym"],
  },
  progress: {
    en: ["#fitnessprogress", "#fitness", "#workout", "#gym"],
    es: ["#progreso", "#fitness", "#ejercicio", "#gym"],
  },
  glossary: {
    en: ["#fitnesstips", "#fitness", "#workout", "#gym"],
    es: ["#consejosfitness", "#fitness", "#ejercicio", "#gym"],
  },
};

export const hashtagsFor = (
  topic: HashtagTopic,
  locale: Locale,
  count: number,
): string[] => HASHTAGS[topic][locale].slice(0, Math.max(0, count));

const LEAD: Record<PieceKind, Record<Locale, string>> = {
  guide: {
    en: "The full guide, with its sources",
    es: "La guía completa, con sus fuentes",
  },
  calc: { en: "Try it free", es: "Pruébala gratis" },
  exercise: {
    en: "How to do it, step by step",
    es: "Cómo hacerlo, paso a paso",
  },
};

const IN_BIO: Record<Locale, string> = {
  en: "link in bio",
  es: "enlace en la bio",
};

/** Cut at the last whole word that fits, with an ellipsis. */
const clipWords = (text: string, max: number): string => {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  if (max <= 1) return "";
  const cut = chars.slice(0, max - 1).join("");
  const space = cut.lastIndexOf(" ");
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
};

/** Where to read on: the tagged link, or the bio where a caption link
 * doesn't open. */
export const readOnLine = (
  kind: PieceKind,
  destination: Destination,
  locale: Locale,
  link: string,
): string =>
  `${LEAD[kind][locale]}: ${destination.linkClickable ? link : IN_BIO[locale]}`;

export type ComposedPost = {
  /** The title field, for a channel that has one (YouTube, Reddit); else "". */
  title: string;
  text: string;
  /** The page's link, tagged for this channel and piece. */
  link: string;
};

/**
 * The starting post: the title, the summary, where to read on (the tagged
 * link, or "link in bio" where a caption link doesn't open) and the topic's
 * hashtags. A summary too long for the channel is cut at a word, so the post
 * always fits its limit.
 */
export const composePost = (
  piece: SocialPiece,
  destination: Destination,
  locale: Locale,
): ComposedPost => {
  const copy = piece[locale] ?? piece.en;
  const lang = piece[locale] ? locale : "en";
  const link = taggedUrl(copy.url, destination.id, piece.id);
  const linkLine = readOnLine(piece.kind, destination, lang, link);
  const tags = hashtagsFor(piece.topic, lang, destination.hashtags).join(" ");
  const heading =
    destination.id === "whatsapp" ? `*${copy.title}*` : copy.title;

  const build = (description: string) =>
    [heading, description, linkLine, tags].filter(Boolean).join("\n\n");

  let text = build(copy.description);
  const { limit } = destination;
  if (limit !== null && postLength(text, destination.id) > limit) {
    const room =
      limit -
      postLength(build(""), destination.id) -
      // `build("")` drops the summary's paragraph break; the clipped one has it.
      2;
    text = room > 0 ? build(clipWords(copy.description, room)) : build("");
  }

  return {
    title: destination.titleLimit
      ? clipWords(copy.title, destination.titleLimit)
      : "",
    text,
    link,
  };
};
