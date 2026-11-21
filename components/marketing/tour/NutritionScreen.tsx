"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { Rise, useBeat } from "@/components/marketing/tour/live";
import {
  MealCard,
  type MockEntry,
  type MockFood,
} from "@/components/marketing/tour/MealCard";
import {
  MockButton,
  MockCard,
  MockLabel,
  MockSection,
  MockStat,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * Nutrition's loop, 7.5 s in all (the download phone's dwell per tab):
 * 0. The seam: oats for breakfast and pasta for lunch, 1101 / 2300 kcal.
 *    Everything snaps here, back at the top.
 * 1. A tap on Breakfast's "+"; 2. the eggs slide in, and Breakfast's
 *    calories, the day's totals and their bars roll up to 1338.
 * 3. The screen nudges down to Lunch (so its new row lands above the tab bar
 *    of a 16rem phone too); 4. a tap on Lunch's "+"; 5. the chicken slides
 *    in, and everything rolls to the day as it stands at 18:42: 1640 / 2300
 *    kcal, protein 120 / 170 g.
 * 6. The content glides down past Dinner and Snacks to the Phase card; the
 *    day-plans button and the phase's targets settle in as they arrive.
 * 7. Settled: the still frame (everything logged, the phase in view),
 *    complete on its own.
 */
const BEATS = [500, 450, 1100, 600, 450, 1300, 1000, 2100];

const TAP_BREAKFAST = 1;
const LOG_BREAKFAST = 2;
const REACH_LUNCH = 3;
const TAP_LUNCH = 4;
const LOG_LUNCH = 5;
const GLIDE = 6;

/** The nudge of beats 3–5: the title slips under the top pill, the totals
 * stay in view. */
const LUNCH_SCROLL = 48;
/** The glide from beat 6: the chicken row tucks under the top pill and the
 * Phase card shows its four targets above the tab bar of a 17rem phone. */
const PHASE_SCROLL = 410;

/** Today's diary at 18:42 (`DEMO.food`): breakfast 540, lunch 720, dinner
 * nothing yet, snacks 380; 1640 kcal, P 120 · C 166 · F 55. */
const FOOD = DEMO.food.items;

type FoodId = keyof typeof FOOD;

const food = (id: FoodId): MockFood => ({
  name: `tour.mock.nutrition.${id}`,
  ...FOOD[id],
});

/** The four meals, always shown (an empty one is just its header); `at` is
 * the beat an entry is logged on, none = before the loop. */
const MEALS: {
  name: TranslationKey;
  tap?: number;
  foods: { id: FoodId; at?: number }[];
}[] = [
  {
    name: "tour.mock.nutrition.breakfast",
    tap: TAP_BREAKFAST,
    foods: [{ id: "oats" }, { id: "egg", at: LOG_BREAKFAST }],
  },
  {
    name: "tour.mock.nutrition.lunch",
    tap: TAP_LUNCH,
    foods: [{ id: "pasta" }, { id: "chicken", at: LOG_LUNCH }],
  },
  { name: "tour.mock.nutrition.dinner", foods: [] },
  {
    name: "tour.mock.nutrition.snacks",
    foods: [{ id: "almonds" }, { id: "granola" }],
  },
];

const MACROS = [
  {
    key: "tour.mock.nutrition.protein",
    field: "proteinG",
    target: DEMO.phase.proteinG,
  },
  {
    key: "tour.mock.nutrition.carbs",
    field: "carbsG",
    target: DEMO.phase.carbsG,
  },
  { key: "tour.mock.nutrition.fat", field: "fatG", target: DEMO.phase.fatG },
] as const;

/** The phase's targets, two to a row as `PhaseCard` lays them out. */
const TARGETS: { key: TranslationKey; value: number; unit?: string }[] = [
  { key: "tour.mock.nutrition.calories", value: DEMO.phase.kcal },
  { key: "tour.mock.nutrition.protein", value: DEMO.phase.proteinG, unit: "g" },
  { key: "tour.mock.nutrition.carbs", value: DEMO.phase.carbsG, unit: "g" },
  { key: "tour.mock.nutrition.fat", value: DEMO.phase.fatG, unit: "g" },
];

/** A bar's fill: never past full, and never red (one day over is not a
 * failure; the weekly average is what gets judged). */
const share = (value: number, target: number) =>
  `${Math.min(1, value / target) * 100}%`;

const GROW =
  "transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

/** Something that comes into view on the glide: it settles a few px up. */
const settle = (shown: boolean, instant: boolean) =>
  cn(
    !shown && "translate-y-1.5 opacity-0",
    !instant &&
      "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  );

/** Nutrition tab, in the app's order: the day stepper and the day's totals,
 * the four meals, the day-plans button and the running phase. */
export const NutritionScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;
  const animated = !instant;
  const arrived = beat >= GLIDE;

  const meals = MEALS.map((meal) => ({
    ...meal,
    entries: meal.foods.map(
      ({ id, at }): MockEntry => ({
        food: food(id),
        logged: at === undefined || beat >= at,
      }),
    ),
  }));
  const eaten = meals
    .flatMap((m) => m.entries)
    .filter((e) => e.logged)
    .map((e) => e.food);
  const total = (field: "kcal" | "proteinG" | "carbsG" | "fatG") =>
    Math.round(eaten.reduce((sum, f) => sum + f[field], 0));
  const kcal = total("kcal");
  const [beforeLeft, afterLeft] = t("tour.mock.nutrition.left").split("{n}");

  return (
    <PhoneChrome
      tab="nutrition"
      title={t("tour.tab.nutrition")}
      subtitle={t("tour.mock.nutrition.subtitle")}
      scroll={arrived ? PHASE_SCROLL : beat >= REACH_LUNCH ? LUNCH_SCROLL : 0}
      instant={instant}
    >
      <Rise order={0}>
        <div className="mb-2 flex items-center justify-between">
          <span className="flex h-[25px] w-[25px] items-center justify-center rounded-full bg-ink-800 text-ink-400">
            <ChevronLeftIcon size={13} />
          </span>
          <span className="text-[11px] font-semibold text-ink-50">
            {t("tour.mock.nutrition.today")}
          </span>
          {/* On today: there is no next day to step to. */}
          <span className="flex h-[25px] w-[25px] items-center justify-center rounded-full bg-ink-800 text-ink-400 opacity-30">
            <ChevronRightIcon size={13} />
          </span>
        </div>

        <MockCard>
          <div className="flex items-baseline justify-between">
            <p className="flex items-baseline whitespace-nowrap">
              <span className="text-[21px] leading-[26px] font-bold text-ink-50">
                <MockRoll value={kcal} animated={animated} />
              </span>
              <span className="ml-1 text-[10px] text-ink-400">
                / {DEMO.phase.kcal} kcal
              </span>
            </p>
            <span className="ml-2 shrink truncate text-right text-[8.5px] text-ink-400">
              {beforeLeft}
              <MockRoll value={DEMO.phase.kcal - kcal} animated={animated} />
              {afterLeft}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700">
            <div
              className={cn("h-full rounded-full bg-brand", !instant && GROW)}
              style={{ width: share(kcal, DEMO.phase.kcal) }}
            />
          </div>
          <div className="mt-3 flex gap-3">
            {MACROS.map(({ key, field, target }) => {
              const value = total(field);
              return (
                <div key={key} className="flex min-w-0 flex-1 flex-col">
                  {/* A third of the card is narrow: the amount wraps under
                      the label, as in the app; the bars stay level. */}
                  <div className="flex flex-1 flex-wrap items-baseline justify-between gap-x-1">
                    <MockLabel className="text-[7px] leading-[10px]">
                      {t(key)}
                    </MockLabel>
                    <span className="text-[8px] leading-[11px] whitespace-nowrap text-ink-300">
                      <MockRoll value={value} animated={animated} />
                      {` / ${target} g`}
                    </span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-ink-700">
                    <div
                      className={cn(
                        "h-full rounded-full bg-brand",
                        !instant && GROW,
                      )}
                      style={{ width: share(value, target) }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </MockCard>
      </Rise>

      {meals.map((meal, i) => (
        <Rise key={meal.name} order={1 + i} className="mt-2">
          <MealCard
            name={meal.name}
            entries={meal.entries}
            tap={meal.tap === beat}
            instant={instant}
          />
        </Rise>
      ))}

      <Rise order={1 + meals.length} className="mt-2">
        <div
          className={settle(arrived, instant)}
          style={arrived && !instant ? { transitionDelay: "200ms" } : undefined}
        >
          <MockButton>{t("tour.mock.nutrition.ideas")}</MockButton>
        </div>
      </Rise>

      <Rise order={2 + meals.length} className="mt-5">
        <MockSection label={t("tour.mock.nutrition.phase")} />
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
          <div className="mt-3.5 grid grid-cols-2 gap-x-2 gap-y-3">
            {TARGETS.map(({ key, value, unit }, i) => (
              <div
                key={key}
                className={settle(arrived, instant)}
                style={
                  arrived && !instant
                    ? { transitionDelay: `${300 + i * 90}ms` }
                    : undefined
                }
              >
                <MockStat label={t(key)} value={value} unit={unit} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[8.5px] leading-[13px] text-ink-500">
            {t("tour.mock.nutrition.carbsLever")}
          </p>
          <MockButton className="mt-3.5">
            {t("tour.mock.nutrition.weekPlan")}
          </MockButton>
        </MockCard>
      </Rise>
    </PhoneChrome>
  );
};
