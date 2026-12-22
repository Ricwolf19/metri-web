"use client";

import { USDA_FDC_URL } from "@/lib/foods/online";
import { useT } from "@/lib/i18n";

/** USDA FoodData Central's credit, wherever its online results show: CC0 asks for none, and
 * USDA asks to be cited, so the section says where its foods come from. */
export const UsdaCredit = () => {
  const t = useT();
  return (
    <a
      href={USDA_FDC_URL}
      target="_blank"
      rel="noreferrer noopener"
      className="text-xs text-ink-400 underline-offset-2 hover:text-ink-200 hover:underline"
    >
      {t("foods.online.credit")}
    </a>
  );
};
