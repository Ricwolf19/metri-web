"use client";

import { ChevronRightIcon, DatabaseIcon } from "@/components/icons";
import { MockCard } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";

/**
 * Nutrition's Your food data, the tab's last block (the app's `FoodDataCard`
 * on `DataEntryRow`, since 2026-12-03): ONE row, the module's name over
 * "Export, import, fill it with AI" and a chevron. Its imports, exports and
 * both AI prompts open in a sheet the loop never opens, so they stay out of
 * the day's way here as in the app.
 */
export const FoodDataRow = () => {
  const t = useT();
  return (
    <MockCard
      tone="sunken"
      className="flex min-h-[31px] items-center rounded-[6px] py-2 pr-2 pl-3"
    >
      <DatabaseIcon size={13} className="shrink-0 text-ink-400" />
      <span className="ml-2 min-w-0 flex-1 pr-1.5">
        <span className="block text-[10px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.foodData")}
        </span>
        <span className="mt-0.5 block text-[10px] leading-[14px] text-ink-300">
          {t("tour.mock.nutrition.dataLine")}
        </span>
      </span>
      <ChevronRightIcon size={13} className="shrink-0 text-ink-400" />
    </MockCard>
  );
};
