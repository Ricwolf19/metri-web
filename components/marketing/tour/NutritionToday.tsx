"use client";

import { DEMO } from "@/components/marketing/tour/demo";
import { EASE_OUT, GROW } from "@/components/marketing/tour/live";
import {
  fillSlots,
  fillWidth,
  MockCard,
  MockLabel,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/** Calories, macros and fiber, as the day's diary sums them. */
export type DayTotals = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
};

const PHASE = DEMO.phase;
/** The app's fiber goal: 14 g per 1000 kcal of the phase's calories. */
const FIBER_G = (PHASE.kcal / 1000) * 14;

/** Each bar's label, target and series colour (`macroColor`); fiber is
 * plain grey, a nutrient rather than a macro. */
const BARS: {
  key: TranslationKey;
  field: keyof Omit<DayTotals, "kcal">;
  target: number;
  fill: string;
}[] = [
  {
    key: "tour.mock.nutrition.protein",
    field: "proteinG",
    target: PHASE.proteinG,
    fill: "bg-macro-protein",
  },
  {
    key: "tour.mock.nutrition.carbs",
    field: "carbsG",
    target: PHASE.carbsG,
    fill: "bg-macro-carbs",
  },
  {
    key: "tour.mock.nutrition.fat",
    field: "fatG",
    target: PHASE.fatG,
    fill: "bg-macro-fat",
  },
  {
    key: "tour.mock.nutrition.fiber",
    field: "fiberG",
    target: FIBER_G,
    fill: "bg-ink-300",
  },
];

/** The ring's geometry, the app's 120 dp `KcalRing` at mock scale. */
const RING = 84;
const STROKE = 7;
const R = (RING - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * The day against the phase (`DayTotalsCard`): the calories as a ring that
 * fills toward the target, and beside it what is left and the macros and
 * fiber as bars in their own colours.
 */
export const DayTotalsCard = ({
  totals,
  instant,
}: {
  totals: DayTotals;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const animated = !instant;
  const filled = Math.min(1, totals.kcal / PHASE.kcal) * CIRCUMFERENCE;
  return (
    <MockCard className="flex items-center gap-3.5">
      <span className="relative flex h-[84px] w-[84px] shrink-0 items-center justify-center">
        <svg
          viewBox={`0 0 ${RING} ${RING}`}
          className="absolute inset-0 -rotate-90"
          fill="none"
        >
          <circle
            cx={RING / 2}
            cy={RING / 2}
            r={R}
            strokeWidth={STROKE}
            className="stroke-ink-700"
          />
          <circle
            cx={RING / 2}
            cy={RING / 2}
            r={R}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${filled} ${CIRCUMFERENCE}`}
            className={cn(
              "stroke-brand",
              !instant &&
                cn("transition-[stroke-dasharray] duration-700", EASE_OUT),
            )}
          />
        </svg>
        <span className="relative flex flex-col items-center">
          <span className="text-[17px] leading-[21px] font-bold text-ink-50">
            <MockRoll value={Math.round(totals.kcal)} animated={animated} />
          </span>
          <span className="text-[7.5px] leading-[10px] text-ink-400">
            {t("tour.mock.nutrition.ofKcal", { n: PHASE.kcal })}
          </span>
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[7px]">
        <span className="text-[10px] leading-[13px] font-semibold text-ink-50">
          {fillSlots(t("tour.mock.nutrition.left"), {
            n: (
              <MockRoll
                value={PHASE.kcal - Math.round(totals.kcal)}
                animated={animated}
              />
            ),
          })}
        </span>
        {BARS.map(({ key, field, target, fill }) => {
          const value = totals[field];
          return (
            <span key={key} className="block">
              <span className="flex flex-wrap items-baseline justify-between gap-x-1">
                <MockLabel className="text-[7px] leading-[10px]">
                  {t(key)}
                </MockLabel>
                <span className="text-[8px] leading-[11px] whitespace-nowrap text-ink-200">
                  <MockRoll value={Math.round(value)} animated={animated} />
                  {` / ${Math.round(target)} g`}
                </span>
              </span>
              <span className="mt-0.5 block h-1 overflow-hidden rounded-full bg-ink-700">
                <span
                  className={cn(
                    "block h-full rounded-full",
                    fill,
                    !instant && GROW,
                  )}
                  // Never past full, and never red: one day over is not a
                  // failure, the weekly average is what gets judged.
                  style={{ width: fillWidth(value, target) }}
                />
              </span>
            </span>
          );
        })}
      </span>
    </MockCard>
  );
};

/**
 * The diary's habit under the day's totals (the app's `FoodStreak`): this
 * week Monday first, a filled dot on each day food was logged, today's
 * letter underlined, the days still to come dashed, and the days in a row
 * said positively. Never red, never "missed".
 */
export const FoodStreak = () => {
  const t = useT();
  const letters = t("tour.mock.weekdays").split(",");
  const today = DEMO.today.weekday;
  return (
    <div className="mt-2 flex items-center">
      <span className="flex shrink-0 gap-1">
        {letters.map((letter, i) => (
          <span key={i} className="flex w-[12.5px] flex-col items-center">
            <span
              className={cn(
                "text-[8.5px] leading-[11px] text-ink-400",
                i === today && "font-bold underline",
              )}
            >
              {letter}
            </span>
            <span
              className={cn(
                "mt-[3px] h-[8.5px] w-[8.5px] rounded-full",
                i <= today
                  ? "bg-lime-400"
                  : "border border-dashed border-ink-600",
              )}
            />
          </span>
        ))}
      </span>
      <span className="ml-2 min-w-0 flex-1 text-[8.5px] leading-[12px] text-ink-300">
        {t("tour.mock.nutrition.streak", { n: DEMO.food.streakDays })}
      </span>
    </div>
  );
};
