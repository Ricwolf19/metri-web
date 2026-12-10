import "server-only";

import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";

import {
  clip,
  OG_COLOR,
  OgBrand,
  type OgCard,
  ogContentType,
  ogFonts,
  OgFooter,
  OgFrame,
} from "@/lib/og/render";

/**
 * A page's Open Graph card redrawn for the feeds: a 4:5 portrait for an
 * Instagram or Facebook post, and a 9:16 story that doubles as a Reel,
 * TikTok or Short cover. Same words as the page's card (`lib/og/cards.ts`),
 * stacked for a phone. `/admin/social` offers both to download
 * (`/og/social`).
 */

const SOCIAL_FORMATS = {
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
} as const;
export type SocialFormat = keyof typeof SOCIAL_FORMATS;

export const isSocialFormat = (value: unknown): value is SocialFormat =>
  typeof value === "string" && Object.hasOwn(SOCIAL_FORMATS, value);

const titleSize = (title: string) => {
  const n = title.length;
  if (n <= 24) return 104;
  if (n <= 44) return 88;
  return 72;
};

const drawSocial = (card: OgCard, format: SocialFormat) => {
  const story = format === "story";
  const items = (card.panel?.items ?? []).slice(0, story ? 5 : 4);
  return new ImageResponse(
    // The story keeps its words off the top and bottom, where a phone's
    // story and Reel players draw their own controls.
    <OgFrame padding={story ? "200px 84px 300px" : "84px 84px 72px"}>
      <OgBrand />
      <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
        <span
          style={{
            fontFamily: "Geist Mono",
            fontSize: "26px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: OG_COLOR.brand,
          }}
        >
          {clip(card.eyebrow, 56)}
        </span>
        <span
          style={{
            fontSize: `${titleSize(card.title)}px`,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: "-2px",
            color: OG_COLOR.text,
          }}
        >
          {clip(card.title, 80)}
        </span>
        {card.description ? (
          <span
            style={{ fontSize: "36px", lineHeight: 1.4, color: OG_COLOR.muted }}
          >
            {clip(card.description, story ? 220 : 170)}
          </span>
        ) : null}
        {items.length ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              marginTop: "18px",
              padding: "34px 36px",
              borderRadius: "28px",
              background: "rgba(255,255,255,0.035)",
              border: `1px solid ${OG_COLOR.border}`,
            }}
          >
            {card.panel?.title ? (
              <span
                style={{
                  fontFamily: "Geist Mono",
                  fontSize: "22px",
                  letterSpacing: "2px",
                  textTransform: "uppercase",
                  color: OG_COLOR.faint,
                }}
              >
                {card.panel.title}
              </span>
            ) : null}
            {items.map((item, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "18px",
                }}
              >
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "3px",
                    background: OG_COLOR.brand,
                    flexShrink: 0,
                    marginTop: "15px",
                  }}
                />
                <span
                  style={{
                    fontFamily: card.panel?.code ? "Geist Mono" : "Geist",
                    fontSize: "30px",
                    lineHeight: 1.3,
                    color: OG_COLOR.soft,
                  }}
                >
                  {clip(item.label, 70)}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <OgFooter url={card.url} note={card.note} />
    </OgFrame>,
    { ...SOCIAL_FORMATS[format], fonts: ogFonts() },
  );
};

/** Drawn once per card and format, kept until the next deploy (its words
 * ship with the code), as the page cards are. */
const socialPng = async (card: OgCard, format: SocialFormat) => {
  "use cache";
  cacheLife("max");
  return new Uint8Array(await drawSocial(card, format).arrayBuffer());
};

/** The PNG as a response: inline for the composer's preview, an attachment
 * named after the page when `download` is set. Never indexed. */
export const renderSocialCard = async (
  card: OgCard,
  format: SocialFormat,
  download: string | null,
) =>
  new Response(await socialPng(card, format), {
    headers: {
      "content-type": ogContentType,
      "cache-control":
        process.env.NODE_ENV === "development"
          ? "no-cache, no-store"
          : "public, max-age=3600, s-maxage=86400",
      "x-robots-tag": "noindex",
      ...(download
        ? { "content-disposition": `attachment; filename="${download}"` }
        : {}),
    },
  });
