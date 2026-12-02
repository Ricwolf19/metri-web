"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FlameIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { Rise, useBeat } from "@/components/marketing/tour/live";
import {
  MealCard,
  type MockEntry,
  type MockFood,
  type MockMeal,
} from "@/components/marketing/tour/MealCard";
import {
  MockButton,
  MockCard,
  MockIconButton,
  MockLabel,
  MockSection,
  MockStat,
} from "@/components/marketing/tour/mock-ui";
import {
  type DayTotals,
  DayTotalsCard,
} from "@/components/marketing/tour/NutritionToday";
import { NutritionReport } from "@/components/marketing/tour/NutritionReport";
import {
  type MockScroll,
  PhoneChrome,
} from "@/components/marketing/tour/PhoneChrome";
import { WaterCard } from "@/components/marketing/tour/WaterCard";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * Nutrition's loop, 7.5 s in all (the download phone's dwell per tab):
 * 0. Today at the top: lunch's chicken not logged yet, 1338 / 2300 kcal, 1.5 L
 *    of water. The seam, so everything snaps here.
 * 1. A tap on "+250 ml"; 2. the water rolls to 1.75 L and its bar grows.
 * 3. The content nudges down until Lunch is in view under the ring, the
 *    meals' dots popping in turn; 4. a tap on Lunch's "+";
 * 5. the chicken slides in: Lunch rolls to 720, the ring fills to 1640 and
 *    protein's bar grows to 120 / 170 g.
 * 6. On to Reports: the week's bars grow against the goal and the average,
 *    and the calories split by meal in each meal's colour.
 * 7. On to Phase & targets: the cut's targets, this week against the plan
 *    and the BMR and TDEE they start from settle in as they arrive.
 * 8. Back to the top: the still frame, the day as it stands at 18:42
 *    (1640 kcal, protein 120 / 170 g), complete on its own.
 */
const BEATS = [500, 400, 800, 600, 400, 1100, 1000, 1300, 1400];

const TAP_WATER = 1;
const DRINK = 2;
const MEALS_IN_VIEW = 3;
const TAP_LUNCH = 4;
const LOG_LUNCH = 5;
const REPORTS = 6;
const PHASE_IN_VIEW = 7;

/** Where each glide lands: Lunch's foot over the tab bar with the ring still
 * in view, Reports under the top edge, then the energy card's foot. */
const LUNCH: MockScroll = { to: "lunch", align: "end" };
const SCROLL: Record<number, MockScroll> = {
  [MEALS_IN_VIEW]: LUNCH,
  [TAP_LUNCH]: LUNCH,
  [LOG_LUNCH]: LUNCH,
  [REPORTS]: { to: "reports" },
  [PHASE_IN_VIEW]: { to: "energy", align: "end" },
};

const FOOD = DEMO.food.items;
type FoodId = keyof typeof FOOD;

const food = (id: FoodId): MockFood => ({
  name: `tour.mock.nutrition.${id}`,
  ...FOOD[id],
});

/** The five meals, always shown (an empty one is just its header); `at` is
 * the beat an entry is logged on, none = before the loop. */
const MEALS: {
  meal: MockMeal;
  tap?: number;
  foods: { id: FoodId; at?: number }[];
}[] = [
  { meal: "breakfast", foods: [{ id: "oats" }, { id: "egg" }] },
  {
    meal: "lunch",
    tap: TAP_LUNCH,
    foods: [{ id: "pasta" }, { id: "chicken", at: LOG_LUNCH }],
  },
  { meal: "dinner", foods: [] },
  { meal: "snack", foods: [{ id: "almonds" }, { id: "granola" }] },
  { meal: "other", foods: [] },
];

/** The phase's targets, two by two as `MacroStats` lays them out. */
const TARGETS: { key: TranslationKey; value: number; unit?: string }[] = [
  { key: "tour.mock.nutrition.calories", value: DEMO.phase.kcal },
  { key: "tour.mock.nutrition.protein", value: DEMO.phase.proteinG, unit: "g" },
  { key: "tour.mock.nutrition.carbs", value: DEMO.phase.carbsG, unit: "g" },
  { key: "tour.mock.nutrition.fat", value: DEMO.phase.fatG, unit: "g" },
];

/** The meals' dots pop in turn as the nudge brings them into view. */
const POP_STEP_MS = 90;

/** Something the glide brings into view settles a few px up as it arrives,
 * `delay` ms after the glide starts. */
const settle = (shown: boolean, instant: boolean, delay: number) => ({
  className: cn(
    !shown && "translate-y-1.5 opacity-0",
    !instant &&
      "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  ),
  style: shown && !instant ? { transitionDelay: `${delay}ms` } : undefined,
});

/** This week's planned weight: the phase's start less its rate, eleven
 * weeks in (the app judges the twelfth week against it). */
const PLANNED_KG =
  Math.round(
    (DEMO.body.startKg + DEMO.phase.rateKgPerWeek * (DEMO.phase.week - 1)) *
      100,
  ) / 100;

/** Nutrition tab, in its four sections: Today (the day's totals, its water,
 * the five meals), Reports, Phase & targets, and Your food data last. */
export const NutritionScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;

  const logged = (at?: number) => at === undefined || beat >= at;
  const meals = MEALS.map((meal) => ({
    ...meal,
    entries: meal.foods.map(
      ({ id, at }): MockEntry => ({ food: food(id), logged: logged(at) }),
    ),
  }));
  const eaten = MEALS.flatMap((m) => m.foods)
    .filter(({ at }) => logged(at))
    .map(({ id }) => FOOD[id]);
  const sum = (field: keyof DayTotals) =>
    eaten.reduce((s, f) => s + f[field], 0);
  const totals: DayTotals = {
    kcal: sum("kcal"),
    proteinG: sum("proteinG"),
    carbsG: sum("carbsG"),
    fatG: sum("fatG"),
    fiberG: sum("fiberG"),
  };
  const water = DEMO.food.waterMl + (beat >= DRINK ? DEMO.food.glassMl : 0);
  const arrived = beat >= PHASE_IN_VIEW;
  const weekIn = settle(arrived, instant, 350);
  const energyIn = settle(arrived, instant, 450);

  return (
    <PhoneChrome
      tab="nutrition"
      title={t("tour.tab.nutrition")}
      subtitle={t("tour.mock.nutrition.subtitle")}
      scroll={SCROLL[beat] ?? null}
      instant={instant}
    >
      <Rise order={0}>
        {/* The section's title IS the day it shows. */}
        <MockSection
          className="mt-0"
          label={t("tour.mock.nutrition.today")}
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
        <DayTotalsCard totals={totals} instant={instant} />
      </Rise>

      <Rise order={1} className="mt-2">
        <WaterCard ml={water} tapping={beat === TAP_WATER} instant={instant} />
      </Rise>

      {meals.map((meal, i) => (
        <Rise key={meal.meal} order={2 + i} anchor={meal.meal} className="mt-2">
          <MealCard
            meal={meal.meal}
            entries={meal.entries}
            tap={meal.tap === beat}
            pop={beat === MEALS_IN_VIEW ? i * POP_STEP_MS : null}
            instant={instant}
          />
        </Rise>
      ))}

      <Rise order={2 + meals.length} className="mt-2">
        <MockButton>{t("tour.mock.nutrition.ideas")}</MockButton>
      </Rise>

      <Rise order={3 + meals.length} anchor="reports">
        <NutritionReport grown={beat >= REPORTS} instant={instant} />
      </Rise>

      <Rise order={4 + meals.length}>
        <MockSection
          label={t("tour.mock.nutrition.phaseTargets")}
          hint={t("tour.mock.nutrition.phaseHint")}
        />
        <MockCard>
          <div className="flex items-center justify-between">
            <span className="min-w-0 flex-1 truncate pr-2 text-[13px] leading-[17px] font-bold text-ink-50">
              {t("tour.mock.nutrition.cut")}
            </span>
            <MockLabel className="shrink-0">
              {t("tour.mock.nutrition.weekOf", {
                n: DEMO.phase.week,
                total: DEMO.phase.weeks,
              })}
            </MockLabel>
          </div>
          <p className="mt-1 text-[10px] leading-[13px] text-ink-400">
            {t("tour.mock.nutrition.losing", {
              n: Math.abs(DEMO.phase.rateKgPerWeek),
            })}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-x-2 gap-y-2.5">
            {TARGETS.map(({ key, value, unit }, i) => (
              <div key={key} {...settle(arrived, instant, 150 + i * 60)}>
                <MockStat label={t(key)} value={value} unit={unit} />
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[8.5px] leading-[12px] text-ink-500">
            {t("tour.mock.nutrition.carbsLever")}
          </p>
          <MockButton className="mt-3">
            {t("tour.mock.nutrition.weekPlan")}
          </MockButton>
        </MockCard>

        <p className="mt-3 text-[10px] leading-[13px] font-semibold text-ink-200">
          {t("tour.mock.nutrition.thisWeek")}
        </p>
        <p className="mt-0.5 mb-1.5 text-[8.5px] leading-[11px] text-ink-400">
          {t("tour.mock.nutrition.thisWeekHint")}
        </p>
        <MockCard>
          <div
            className={cn("flex gap-2", weekIn.className)}
            style={weekIn.style}
          >
            <MockStat
              label={t("tour.mock.nutrition.planned")}
              value={PLANNED_KG}
              unit="kg"
            />
            <MockStat
              label={t("tour.mock.metrics.weekAverage")}
              value={DEMO.body.weekAvgKg}
              unit="kg"
            />
          </div>
          <p className="mt-2.5 text-[10px] leading-[14px] text-ink-200">
            {t("tour.mock.nutrition.onPlan")}
          </p>
        </MockCard>

        {/* BMR and TDEE live here, beside the phase whose targets start
            from them. */}
        <MockCard className="mt-2" anchor="energy">
          <div className="mb-3 flex items-center gap-1.5">
            <FlameIcon size={13} className="shrink-0 text-brand" />
            <MockLabel tone="brand" className="min-w-0 truncate">
              {t("tour.mock.energy")}
            </MockLabel>
          </div>
          <div
            className={cn("flex gap-2", energyIn.className)}
            style={energyIn.style}
          >
            <MockStat
              label={t("tour.mock.bmr")}
              value={DEMO.energy.bmr}
              unit={t("tour.mock.kcalDay")}
            />
            <MockStat
              label={t("tour.mock.tdee")}
              value={DEMO.energy.tdee}
              unit={t("tour.mock.kcalDay")}
            />
          </div>
          <p className="mt-3 text-[8.5px] leading-[11px] text-ink-400">
            {t("tour.mock.energyMeta")}
          </p>
        </MockCard>
      </Rise>
    </PhoneChrome>
  );
};
