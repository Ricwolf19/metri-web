import { isLocale } from "@/lib/i18n/config";
import { CALC_IDS } from "@/lib/i18n/routes";
import { calcCard, docCard, exerciseCard } from "@/lib/og/cards";
import type { OgCard } from "@/lib/og/render";
import { isSocialFormat, renderSocialCard } from "@/lib/og/social";
import { isOneOf } from "@/lib/utils";

/** Also what keeps a guide's id from reaching the file system as a path. */
const ID_RE = /^[a-z0-9-]{1,80}$/;

/**
 * A guide's, calculator's or exercise's card sized for the feeds, which
 * `/admin/social` previews and downloads:
 * `/og/social?kind=guide&id=sleep&locale=es&format=story[&download=1]`.
 * The words are the page's public Open Graph card's; never indexed, never in
 * the sitemap.
 */
export const GET = async (req: Request) => {
  const params = new URL(req.url).searchParams;
  const kind = params.get("kind");
  const id = params.get("id") ?? "";
  const rawLocale = params.get("locale");
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const format = params.get("format");
  if (!ID_RE.test(id) || !isSocialFormat(format))
    return new Response("Bad request", { status: 400 });

  let card: OgCard | null = null;
  if (kind === "guide") card = docCard(id, locale);
  else if (kind === "calc" && isOneOf(CALC_IDS, id))
    card = calcCard(id, locale);
  else if (kind === "exercise") card = exerciseCard(id, locale);
  if (!card) return new Response("Not found", { status: 404 });

  const download =
    params.get("download") === "1"
      ? `metri-${id}-${format}-${locale}.png`
      : null;
  return renderSocialCard(card, format, download);
};
