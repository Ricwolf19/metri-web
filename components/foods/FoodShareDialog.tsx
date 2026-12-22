"use client";

import { ShareResultDialog } from "@/components/shared/ShareResultDialog";
import { useT } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

/**
 * Share a food at an amount: `/s/food/<id>` (noindex, its card in the
 * preview) and the card itself from `/og/food`, both carrying the amount's
 * short params (`lib/foods/amount-url.ts`), as the calculators share a
 * result. The food page's own URL with the same params reproduces it too.
 */
export const FoodShareDialog = ({
  id,
  locale,
  search,
}: {
  id: string;
  locale: Locale;
  /** The amount's query string ("n=2&u=158", "" for the default). */
  search: string;
}) => {
  const t = useT();
  return (
    <ShareResultDialog
      analyticsId={`food-${id}`}
      fileName={`metri-${id.replace(/[^a-z0-9-]/gi, "-")}.png`}
      triggerLabel={t("foods.shareCta")}
      title={t("foods.shareTitle")}
      description={t("foods.shareDesc")}
      links={() => {
        const { origin } = window.location;
        const tail = search ? `&${search}` : "";
        const query = `id=${encodeURIComponent(id)}&locale=${locale}${tail}`;
        return {
          url: `${origin}/s/food/${encodeURIComponent(id)}?locale=${locale}${tail}`,
          imageUrl: `${origin}/og/food?${query}`,
        };
      }}
    />
  );
};
