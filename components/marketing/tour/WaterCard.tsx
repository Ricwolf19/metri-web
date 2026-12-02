"use client";

import { DropletsIcon, UndoIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { GROW } from "@/components/marketing/tour/live";
import {
  fillSlots,
  fillWidth,
  MockButton,
  MockCard,
  MockIconButton,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { hydration } from "@/lib/calculations";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The app's estimate when no hydration result is kept: the week's average
 * weight at a moderate activity level. */
const TARGET_ML = hydration(DEMO.body.weekAvgKg, "moderate").ml;
/** Litres as the card writes them, to the centilitre. */
const litres = (ml: number) => Math.round(ml / 10) / 100;

/**
 * The day's water against its target (`WaterQuickAdd`): what is left, the
 * litres drunk over a blue bar, a glass one tap away, any other amount, the
 * undo, and where the target comes from. `ml` is what is logged on this
 * beat; `tapping` presses the glass.
 */
export const WaterCard = ({
  ml,
  tapping,
  instant,
}: {
  ml: number;
  tapping: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const animated = !instant;
  return (
    <MockCard>
      <div className="flex items-center">
        <DropletsIcon size={13} className="shrink-0 text-water" />
        <span className="ml-1.5 min-w-0 flex-1 truncate text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.water")}
        </span>
        <span className="ml-2 shrink-0 text-[8.5px] text-ink-400">
          {fillSlots(t("tour.mock.nutrition.waterToGo"), {
            n: <MockRoll value={litres(TARGET_ML - ml)} animated={animated} />,
          })}
        </span>
      </div>
      <p className="mt-2 flex items-baseline">
        <span className="text-[17px] leading-[22px] font-bold text-ink-50">
          <MockRoll value={litres(ml)} animated={animated} />
        </span>
        <span className="ml-1 text-[10px] text-ink-400">
          {t("tour.mock.nutrition.waterOf", { n: litres(TARGET_ML) })}
        </span>
      </p>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-700">
        <div
          className={cn("h-full rounded-full bg-water", !instant && GROW)}
          style={{ width: fillWidth(ml, TARGET_ML) }}
        />
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        <MockButton
          className={cn(
            "relative transition-[scale] duration-[110ms] ease-out",
            tapping && "scale-[0.97]",
          )}
        >
          {t("tour.mock.nutrition.waterAdd", { n: DEMO.food.glassMl })}
          {tapping && <MockTap />}
        </MockButton>
        <MockButton>{t("tour.mock.nutrition.waterOther")}</MockButton>
        <MockIconButton>
          <UndoIcon size={11} />
        </MockIconButton>
      </div>
      <p className="mt-2 text-[8.5px] leading-[12px] text-ink-400">
        {t("tour.mock.nutrition.waterHint")}
      </p>
      <p className="mt-0.5 text-[8.5px] leading-[12px] font-medium text-brand underline">
        {t("tour.mock.nutrition.waterCalc")}
      </p>
    </MockCard>
  );
};
