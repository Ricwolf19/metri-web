import { ImageResponse } from "next/og";

import { formatNumber } from "@/lib/foods/amount-text";
import { energyShares, kilojoules } from "@/lib/foods/amounts";
import { FOOD_CATEGORY_KEY } from "@/lib/foods/library";
import { sharedFood } from "@/lib/foods/shared";
import {
  clip,
  OG_COLOR,
  OgBrand,
  ogFonts,
  OgFooter,
  OgFrame,
  ogSize,
  ogUrl,
} from "@/lib/og/render";

/**
 * GET /og/food?id=<food>&locale=<en|es>[&g=|&n=&u=] — a shared food's card
 * (a catalogue food, or a packaged product by `off:<code>`):
 * its name and amount, the kcal, and protein, carbs and fat in their colours,
 * drawn with the share images' frame (`lib/og/render`). Noindex; cached at the
 * CDN, since a food's numbers only change with a deploy.
 */
export const GET = (req: Request) => {
  const { searchParams } = new URL(req.url);
  const data = sharedFood(searchParams.get("id") ?? "", (k) =>
    searchParams.get(k),
  );
  if (!data) return new Response("Unknown food", { status: 400 });
  const { t, locale, values } = data;
  const { proteinG, carbsG, fatG } = data.per100;
  // A partial packaged label's split can't be known: no percentages then.
  const shares =
    proteinG != null && carbsG != null && fatG != null
      ? energyShares({ proteinG, carbsG, fatG })
      : null;
  const macros = [
    {
      label: t("foods.protein"),
      g: values.proteinG,
      pct: shares?.protein,
      color: OG_COLOR.protein,
    },
    {
      label: t("foods.carbs"),
      g: values.carbsG,
      pct: shares?.carbs,
      color: OG_COLOR.carbs,
    },
    {
      label: t("foods.fat"),
      g: values.fatG,
      pct: shares?.fat,
      color: OG_COLOR.fat,
    },
  ];

  return new ImageResponse(
    <OgFrame>
      <OgBrand section={t("foods.title")} />
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <span
          style={{
            fontFamily: "Geist Mono",
            fontSize: "20px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: OG_COLOR.brand,
          }}
        >
          {clip(
            data.kind === "catalog"
              ? t(FOOD_CATEGORY_KEY[data.category])
              : [t("foods.packaged.eyebrow"), data.brand]
                  .filter(Boolean)
                  .join(" · "),
            60,
          )}
        </span>
        <span
          style={{
            fontSize: data.name.length > 40 ? "44px" : "56px",
            fontWeight: 700,
            lineHeight: 1.08,
            color: OG_COLOR.text,
          }}
        >
          {clip(data.name, 90)}
        </span>
        <div style={{ display: "flex", alignItems: "baseline", gap: "18px" }}>
          <span
            style={{ fontSize: "84px", fontWeight: 700, color: OG_COLOR.text }}
          >
            {formatNumber(values.kcal, locale, 0)}
          </span>
          <span style={{ fontSize: "30px", color: OG_COLOR.muted }}>
            kcal · {formatNumber(kilojoules(values.kcal), locale, 0)} kJ
          </span>
        </div>
        <span style={{ fontSize: "28px", color: OG_COLOR.soft }}>
          {clip(data.amount, 70)}
        </span>
        <div style={{ display: "flex", gap: "16px", marginTop: "6px" }}>
          {macros.map((m) => (
            <div
              key={m.label}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                padding: "16px 22px",
                borderRadius: "16px",
                background: "rgba(255,255,255,0.04)",
                border: `1px solid ${OG_COLOR.border}`,
                borderTop: `4px solid ${m.color}`,
              }}
            >
              <span style={{ fontSize: "20px", color: OG_COLOR.muted }}>
                {m.pct == null ? m.label : `${m.label} · ${m.pct}%`}
              </span>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 700,
                  color: OG_COLOR.text,
                }}
              >
                {m.g == null ? "—" : `${formatNumber(m.g, locale, 1)} g`}
              </span>
            </div>
          ))}
        </div>
      </div>
      <OgFooter
        url={ogUrl(data.path)}
        note={
          data.kind === "catalog"
            ? "USDA FoodData Central"
            : "Open Food Facts (ODbL)"
        }
      />
    </OgFrame>,
    {
      ...ogSize,
      fonts: ogFonts(),
      headers: {
        "cache-control": "public, max-age=600, s-maxage=86400",
        "x-robots-tag": "noindex",
      },
    },
  );
};
