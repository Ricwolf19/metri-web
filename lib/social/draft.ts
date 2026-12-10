import type { Locale } from "@/lib/i18n/config";
import type { Destination } from "@/lib/social/destinations";
import { isOneOf } from "@/lib/utils";

/**
 * AI drafts for `/admin/social`: the prompt that turns one guide into a post,
 * and the reading of the answer. Pure, so the server action
 * (`app/admin/social/actions.ts`) only adds the key, the fetch and the
 * admin check. A draft is grounded in the guide's own text and its
 * citations and lands in the composer for a person to check; nothing posts
 * by itself.
 */

/** The Claude model that writes the drafts. */
export const DRAFT_MODEL = "claude-opus-5-5";
export const DRAFT_MAX_TOKENS = 2000;

export const DRAFT_FORMATS = ["caption", "script", "carousel"] as const;
export type DraftFormat = (typeof DRAFT_FORMATS)[number];

export const DRAFT_FORMAT_LABEL: Record<DraftFormat, string> = {
  caption: "Caption",
  script: "Video script",
  carousel: "Carousel",
};

export const isDraftFormat = (value: unknown): value is DraftFormat =>
  isOneOf(DRAFT_FORMATS, value);

/** Enough of a long guide to ground a post, and a bounded prompt. */
const MAX_GUIDE_CHARS = 30_000;

/**
 * A guide's MDX as prose: no imports or exports, a component's tags dropped
 * but its words kept (`<Term id="x">word</Term>` → `word`, a `Callout`'s
 * body stays), self-closing components gone (`<NearbyLinks />`).
 */
export const guideProse = (mdx: string): string =>
  mdx
    .replace(/^\s*(import|export)\s.*$/gm, "")
    .replace(/<[A-Z][\w.]*(\s[^<>]*)?\/>/g, "")
    .replace(/<\/?[A-Z][\w.]*(\s[^<>]*)?>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_GUIDE_CHARS);

const FORMAT_BRIEF: Record<DraftFormat, string> = {
  caption:
    "Write one caption. Open with a hook line that states the guide's most useful finding plainly. Then two to four short lines a reader can act on. End with the closing line given below.",
  script:
    "Write a script for a vertical video under 40 seconds (about 90 spoken words). Use this shape: HOOK (the first 2 seconds, one line), then 3 or 4 BEATS, each with ON-SCREEN TEXT (at most 8 words) and VOICEOVER (one or two sentences), then a CALL TO ACTION. After the script, a line `Caption:` with a caption of at most two sentences that ends with the closing line given below.",
  carousel:
    "Write a carousel of 6 to 8 slides. Slide 1 is a hook of at most 10 words. Each middle slide makes one point in at most 25 words. The last slide says where the full guide is. Number the slides (`Slide 1:` …). After the slides, a line `Sources:` naming the citations the slides rely on, then a line `Caption:` with a caption of at most two sentences that ends with the closing line given below.",
};

export type DraftInput = {
  guide: { title: string; description: string; body: string };
  /** The guide's citations, as printed under it. */
  sources: string[];
  destination: Destination;
  locale: Locale;
  format: DraftFormat;
  /** The tagged link, or the "link in bio" line where a link doesn't open. */
  closing: string;
  hashtags: string[];
};

export const buildDraftPrompt = (
  input: DraftInput,
): { system: string; user: string } => {
  const { destination, guide, sources, format } = input;
  const language = input.locale === "es" ? "Spanish (Mexico)" : "English";
  const limit = destination.limit
    ? `The caption must stay under ${destination.limit} characters.`
    : "Keep the caption short: it is read on a phone.";
  const tags = input.hashtags.length
    ? `End the caption with these hashtags and no others: ${input.hashtags.join(" ")}.`
    : "Use no hashtags.";

  const system = [
    "You draft social media posts for Metri, a free fitness app and website whose guides are built on published research.",
    "Use only what the guide and its sources below say. Add no fact, number, study, statistic or claim from anywhere else, and never strengthen one: if the guide says a habit lowers a risk, never say it prevents or cures anything.",
    "Every factual line must be traceable to a sentence in the guide. If something can't be said from the guide, leave it out.",
    "No medical advice beyond the guide's own words, no promises of results, no before-and-after framing, no shaming of bodies or food.",
    `Write in ${language}, in a plain, friendly voice, without emoji clusters or all-caps words.`,
    "Answer with the post only: no preamble, no notes, no markdown headings.",
  ].join("\n");

  const user = [
    `Channel: ${destination.name}. ${limit}`,
    `Format: ${FORMAT_BRIEF[format]}`,
    `The closing line, exactly: ${input.closing}`,
    tags,
    "",
    `<guide title="${guide.title}">`,
    guide.description,
    "",
    guide.body,
    "</guide>",
    "",
    "<sources>",
    ...(sources.length ? sources.map((s, i) => `${i + 1}. ${s}`) : ["(none)"]),
    "</sources>",
  ].join("\n");

  return { system, user };
};

/** The text of a Messages API answer, or null for anything else (an error
 * body, no text, a reply cut off by the token limit or stopped as a
 * refusal, whose text so far is no draft). */
export const readDraft = (body: unknown): string | null => {
  if (!body || typeof body !== "object") return null;
  const { content, stop_reason: stop } = body as {
    content?: unknown;
    stop_reason?: unknown;
  };
  if (stop === "max_tokens" || stop === "refusal" || !Array.isArray(content))
    return null;
  const text = content
    .filter(
      (block): block is { type: "text"; text: string } =>
        typeof block === "object" &&
        block !== null &&
        (block as { type?: unknown }).type === "text" &&
        typeof (block as { text?: unknown }).text === "string",
    )
    .map((block) => block.text)
    .join("")
    .trim();
  return text || null;
};
