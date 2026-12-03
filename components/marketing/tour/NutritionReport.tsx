"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import {
  DAY_MS,
  TODAY_UTC,
  useDayMonth,
} from "@/components/marketing/tour/dates";
import { DEMO } from "@/components/marketing/tour/demo";
import { EASE_OUT, GROW } from "@/components/marketing/tour/live";
import {
  MOCK_MEALS,
  type MockMeal,
} from "@/components/marketing/tour/MealCard";
import {
  MockCard,
  MockIconButton,
  MockSection,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const PHASE = DEMO.phase;
/** The week's first day, Monday 16. */
const MONDAY = TODAY_UTC - DEMO.today.weekday * DAY_MS;
const MEAL_ORDER: MockMeal[] = ["breakfast", "lunch", "dinner", "snack"];

/** Each day's calories per meal: the days before today, then today (dinner
 * still to come), then the days ahead, unlogged. */
const DAYS: (readonly number[] | null)[] = Array.from({ length: 7 }, (_, i) => {
  if (i < DEMO.reportWeek.length) return DEMO.reportWeek[i];
  if (i === DEMO.today.weekday) {
    const items = DEMO.food.items;
    return [
      items.oats.kcal + items.egg.kcal,
      items.pasta.kcal + items.chicken.kcal,
      0,
      items.almonds.kcal + items.granola.kcal,
    ];
  }
  return null;
});
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
const KCAL = DAYS.map((day) => (day ? sum(day) : 0));
const LOGGED = DAYS.filter((day) => day !== null) as (readonly number[])[];
/** Averages count the logged days only: an unlogged day is unknown, never a
 * zero that drags the week down. */
const AVERAGE = Math.round(sum(KCAL) / LOGGED.length);
const MEAL_AVG = MEAL_ORDER.map((_, m) =>
  Math.round(sum(LOGGED.map((day) => day[m])) / LOGGED.length),
);
const MEAL_SHARE = MEAL_AVG.map((kcal) => Math.round((kcal / AVERAGE) * 100));
/** The split's rows: every meal, Other's empty one too (the app's
 * `report.meals` maps all five); the bar splits only the meals eaten. */
const MEAL_ROWS: { meal: MockMeal; kcal: number; share: number }[] = [
  ...MEAL_ORDER.map((meal, m) => ({
    meal,
    kcal: MEAL_AVG[m],
    share: MEAL_SHARE[m],
  })),
  { meal: "other", kcal: 0, share: 0 },
];
/** The chart's top: room above the goal line. */
const CHART_MAX = PHASE.kcal * 1.1;
const LIT = DEMO.today.weekday;

const y = (kcal: number) => `${(1 - kcal / CHART_MAX) * 100}%`;

/** A bar rising to its value, as `GROW` fills one sideways. */
const GROW_UP = `transition-[height] duration-700 ${EASE_OUT}`;

/**
 * Nutrition's Reports, a calendar week at a time (`NutritionReports`): the
 * section's title with its week arrows, the week's range, then each day's
 * calories against the goal (dashed) and the week's daily average (solid),
 * today's bar lit and read out, and the calories by meal in each meal's
 * colour, a row a meal between hairlines (`MealSplitCard`). `grown` grows
 * the bars and splits in (the glide that brings the section into view).
 */
export const NutritionReport = ({
  grown,
  instant,
}: {
  grown: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const dayMonth = useDayMonth();
  const letters = t("tour.mock.weekdays").split(",");
  const range = `${dayMonth(MONDAY)} – ${dayMonth(MONDAY + 6 * DAY_MS)}`;
  const grow = (delay: number) =>
    !instant && grown ? { transitionDelay: `${delay}ms` } : undefined;

  return (
    <>
      <MockSection
        label={t("tour.mock.nutrition.reports")}
        hint={t("tour.mock.nutrition.reportsHint")}
        info
        right={
          <span className="flex gap-[7px]">
            <MockIconButton>
              <ChevronLeftIcon size={12} />
            </MockIconButton>
            <MockIconButton disabled>
              <ChevronRightIcon size={12} />
            </MockIconButton>
          </span>
        }
      />
      <p className="mb-2 text-[10px] leading-[13px] font-semibold text-ink-50">
        {t("tour.mock.nutrition.thisWeekRange", { range })}
      </p>

      <MockCard>
        <p className="text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.calories")}
        </p>
        <p className="mt-0.5 text-[8.5px] leading-[11px] text-ink-400">
          {t("tour.mock.nutrition.daysLogged", { n: LOGGED.length })}
        </p>
        {/* ChartReadout: the lit bar, today. */}
        <p className="mt-3 flex items-baseline">
          <span className="text-[14px] leading-[18px] font-bold text-ink-50">
            {KCAL[LIT]}
          </span>
          <span className="ml-1 text-[8.5px] text-ink-400">kcal</span>
        </p>
        <p className="text-[8.5px] leading-[11px] text-ink-400">
          {t("tour.mock.nutrition.todayLong", {
            date: dayMonth(MONDAY + LIT * DAY_MS),
          })}
        </p>
        <div className="relative mt-1.5 h-[84px] border-b border-ink-600">
          <div className="absolute inset-0 flex">
            {KCAL.map((kcal, i) => (
              <span key={i} className="flex flex-1 items-end justify-center">
                <span
                  className={cn(
                    "w-[55%] max-w-5 rounded-t-[3px] bg-brand",
                    !instant && GROW_UP,
                    i !== LIT && "opacity-40",
                  )}
                  style={{
                    height: grown ? `${(kcal / CHART_MAX) * 100}%` : 0,
                    ...grow(i * 50),
                  }}
                />
              </span>
            ))}
          </div>
          {/* The goal, dashed; the week's average, solid. */}
          <span
            className="absolute inset-x-0 border-t-[1.5px] border-dashed border-ink-300"
            style={{ top: y(PHASE.kcal) }}
          />
          <span
            className="absolute inset-x-0 h-[1.5px] bg-ink-300"
            style={{ top: y(AVERAGE) }}
          />
        </div>
        <div className="mt-1 flex">
          {KCAL.map((_, i) => (
            <span
              key={i}
              className={cn(
                "flex-1 text-center text-[7px] leading-[9px]",
                i === LIT ? "text-ink-200" : "text-ink-500",
              )}
            >
              {letters[i]} {new Date(MONDAY + i * DAY_MS).getUTCDate()}
            </span>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[8px] leading-[10px] text-ink-400">
          <span className="flex items-center gap-1">
            <span className="flex gap-px">
              <span className="h-[1.5px] w-1 bg-ink-300" />
              <span className="h-[1.5px] w-1 bg-ink-300" />
            </span>
            {t("tour.mock.nutrition.goalLine", { n: PHASE.kcal })}
          </span>
          <span className="flex items-center gap-1">
            <span className="h-[1.5px] w-3 rounded-full bg-ink-300" />
            {t("tour.mock.nutrition.averageLine", { n: AVERAGE })}
          </span>
        </div>
      </MockCard>

      <MockCard className="mt-2">
        <p className="text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.byMeal")}
        </p>
        <p className="mt-0.5 text-[8.5px] leading-[11px] text-ink-300">
          {t("tour.mock.nutrition.byMealHint")}
        </p>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-ink-700">
          {MEAL_ORDER.map((meal, m) => (
            <span
              key={meal}
              className={cn("h-full", !instant && GROW, MOCK_MEALS[meal].dot)}
              style={{
                width: grown ? `${MEAL_SHARE[m]}%` : 0,
                ...grow(m * 80),
              }}
            />
          ))}
        </div>
        <div className="mt-2">
          {MEAL_ROWS.map(({ meal, kcal, share }, i) => (
            <span
              key={meal}
              className={cn(
                "flex items-center gap-2 py-1.5",
                i > 0 && "border-t border-ink-700",
              )}
            >
              <span
                className={cn(
                  "h-[7px] w-[7px] shrink-0 rounded-full",
                  MOCK_MEALS[meal].dot,
                )}
              />
              <span className="min-w-0 flex-1 truncate text-[10px] leading-[13px] text-ink-50">
                {t(MOCK_MEALS[meal].key)}
              </span>
              <span className="text-[10px] leading-[13px] text-ink-300">
                {kcal} kcal
              </span>
              <span className="min-w-[26px] text-right text-[10px] leading-[13px] font-semibold text-ink-50">
                {share}%
              </span>
            </span>
          ))}
        </div>
      </MockCard>
    </>
  );
};
