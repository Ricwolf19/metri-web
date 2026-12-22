"use client";

import { ShareResultDialog } from "@/components/shared/ShareResultDialog";
import { CALCULATORS } from "@/lib/calculators/registry";
import { buildSearch, readState } from "@/lib/calculators/share";
import type { CalcId } from "@/lib/calculators/types";
import { useT } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";

/** The calculator's inputs as the URL holds them right now, through its own
 * (de)serializers, so only its fields travel (never a utm param). */
const searchFromLocation = (calcId: CalcId): string => {
  const config = CALCULATORS[calcId];
  const params = new URLSearchParams(window.location.search);
  const { a, b, compare } = readState(config, (k) => params.get(k));
  return buildSearch(config, a, b, compare);
};

/**
 * Share a calculator result. The inputs live in the `search` string and the
 * result recomputes from them, so the built URL *is* the shareable snapshot:
 * no account, no stored state, fully reproducible. The card image comes from
 * the /og/calc route. Outside the calculator (the page header's icon) `search`
 * is omitted and read from the address bar when the dialog opens: the
 * calculator mirrors its inputs there, 300 ms behind the last change.
 */
export const ShareDialog = ({
  calcId,
  locale,
  search,
  variant,
  size,
  className,
}: {
  calcId: CalcId;
  locale: Locale;
  search?: string;
  variant?: "button" | "icon";
  size?: "sm" | "md";
  className?: string;
}) => {
  const t = useT();
  return (
    <ShareResultDialog
      analyticsId={calcId}
      fileName={`metri-${calcId}.png`}
      triggerLabel={t("calc.shareCta")}
      title={t("calc.shareTitle")}
      description={t("calc.shareDesc")}
      variant={variant}
      size={size}
      triggerClassName={className}
      links={() => {
        const { origin } = window.location;
        const qs = search ?? searchFromLocation(calcId);
        const tail = qs ? `&${qs}` : "";
        return {
          url: `${origin}/s/${calcId}?locale=${locale}${tail}`,
          imageUrl: `${origin}/og/calc?id=${calcId}&locale=${locale}${tail}`,
        };
      }}
    />
  );
};
