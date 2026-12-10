"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  FlameIcon,
  MapPinIcon,
  ShareIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import {
  type FoodLogTap,
  type FoodLogView,
  FoodLogSheet,
} from "@/components/marketing/tour/FoodLogSheet";
import { EASE_OUT, Rise, useBeat } from "@/components/marketing/tour/live";
import {
  MealCard,
  type MockEntry,
  type MockFood,
  type MockMeal,
  type MockOffer,
} from "@/components/marketing/tour/MealCard";
import {
  MockButton,
  MockCard,
  MockIconButton,
  MockLabel,
  MockSection,
  MockStat,
} from "@/components/marketing/tour/mock-ui";
import { FoodDataRow } from "@/components/marketing/tour/NutritionFoodData";
import {
  type DayTotals,
  DayTotalsCard,
  FoodStreak,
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
 * 0. Today at the top: lunch's chicken not logged yet, 1338 / 2300 kcal, the
 *    week's streak, 1.5 L of water. The seam, so everything snaps here.
 * 1. The content nudges down until Lunch is in view under the ring, the
 *    jump row pinning over it with Today lit and the meals' dots popping in
 *    turn; 2. a tap on Lunch's "+".
 * 3. The food search rises over the diary: Lunch, the search, the ways to
 *    log (scan a barcode, describe the meal, quick add, a new food, meal
 *    ideas) and History, the starred chicken first.
 * 4. A tap on the chicken's "+", which turns to a check.
 * 5. A tap on My foods: its Foods | Meals | Recipes chips and the persona's
 *    own protein bar; 6. a tap on Meals: the two saved meals.
 * 7. The sheet goes and the chicken slides in: Lunch rolls to 720, the ring
 *    fills to 1640 and protein's bar grows to 120 / 170 g.
 * 8. On to Phase & targets: the cut's targets, this week against the plan
 *    and the BMR and TDEE they start from settle in as they arrive.
 * 9. On down to the tab's end, Reports lit: the week's bars grow against the
 *    goal and the average, the calories split by meal in each meal's
 *    colour, and under them Your food data settles in, one row.
 * 10. Back to the top: the still frame, the day as it stands at 18:42
 *    (1640 kcal, protein 120 / 170 g), complete on its own.
 */
const BEATS = [500, 500, 300, 900, 550, 550, 850, 800, 850, 950, 750];

const MEALS_IN_VIEW = 1;
const TAP_LUNCH = 2;
const SHEET_UP = 3;
const TAP_FOOD = 4;
const TAP_MINE = 5;
const TAP_MEALS = 6;
const LOG_LUNCH = 7;
const PHASE_IN_VIEW = 8;
const REPORTS = 9;

/** The beats that hold Lunch in view, from the nudge to the logged
 * chicken. */
const AT_LUNCH = [
  MEALS_IN_VIEW,
  TAP_LUNCH,
  SHEET_UP,
  TAP_FOOD,
  TAP_MINE,
  TAP_MEALS,
  LOG_LUNCH,
];

/** Where each glide lands: Lunch's foot over the tab bar with the ring still
 * in view (the sheet rises over it), the energy card's foot, then the data
 * row's foot: the week's charts above it, a little short of the page's end
 * (its bottom padding), so the app would still light Reports. */
const LUNCH: MockScroll = { to: "lunch", align: "end" };
const SCROLL: Record<number, MockScroll> = {
  ...Object.fromEntries(AT_LUNCH.map((b) => [b, LUNCH])),
  [PHASE_IN_VIEW]: { to: "energy", align: "end" },
  [REPORTS]: { to: "foodData", align: "end" },
};

/** The jump row's stops in page order (`NUTRITION_JUMPS`: the day, its
 * targets, the week's reports, the diary in and out), and the one lit on
 * each glide: the section being read. */
const JUMPS: TranslationKey[] = [
  "tour.mock.nutrition.today",
  "tour.mock.nutrition.phaseTargets",
  "tour.mock.nutrition.reports",
  "tour.mock.jump.foodData",
];
const LIT: Record<number, number> = {
  ...Object.fromEntries(AT_LUNCH.map((b) => [b, 0])),
  [PHASE_IN_VIEW]: 1,
  [REPORTS]: 2,
};

/** The food search's list on each beat it is up (History otherwise; Meals
 * held while it slides away), and what a finger presses in it. */
const SHEET_VIEW: Record<number, FoodLogView> = {
  [TAP_MINE]: "foods",
  [TAP_MEALS]: "meals",
  [LOG_LUNCH]: "meals",
};
const SHEET_TAP: Record<number, FoodLogTap> = {
  [TAP_FOOD]: "food",
  [TAP_MINE]: "mine",
  [TAP_MEALS]: "meals",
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
  /** Yesterday's same meal, offered while this one is empty. */
  offer?: MockOffer;
}[] = [
  { meal: "breakfast", foods: [{ id: "oats" }, { id: "egg" }] },
  {
    meal: "lunch",
    tap: TAP_LUNCH,
    foods: [{ id: "pasta" }, { id: "chicken", at: LOG_LUNCH }],
  },
  { meal: "dinner", foods: [], offer: DEMO.food.yesterdayDinner },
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
    !instant && cn("transition-[opacity,translate] duration-300", EASE_OUT),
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

/** Nutrition tab, in its four sections under the jump row (the app's order
 * since 2026-12-03): Today (the day's totals and the week's streak, its
 * water, the five meals, the meal ideas, the day's copy to other days and
 * its share), Phase & targets (the phase with its plan and its hold to end
 * it, this week, the energy, a dietitian near you), the Reports, and Your
 * food data last, one row
 * whose sheet holds the files and the AI prompts. A meal's "+" opens the
 * food search over the diary (`FoodLogSheet`). */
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
  const arrived = beat >= PHASE_IN_VIEW;
  const weekIn = settle(arrived, instant, 350);
  const energyIn = settle(arrived, instant, 450);
  const dataIn = settle(beat >= REPORTS, instant, 450);

  return (
    <PhoneChrome
      tab="nutrition"
      title={t("tour.tab.nutrition")}
      subtitle={t("tour.mock.nutrition.subtitle")}
      jump={{ items: JUMPS, active: LIT[beat] ?? null }}
      scroll={SCROLL[beat] ?? null}
      instant={instant}
      overlay={
        <FoodLogSheet
          shown={beat >= SHEET_UP && beat < LOG_LUNCH}
          view={SHEET_VIEW[beat] ?? "history"}
          tap={SHEET_TAP[beat] ?? null}
          logged={beat >= TAP_FOOD}
          instant={instant}
        />
      }
    >
      <Rise order={0}>
        {/* The section's title IS the day it shows; the stepper goes back
            and up to a month ahead, Today being the way home. */}
        <MockSection
          className="mt-0"
          label={t("tour.mock.nutrition.today")}
          info
          right={
            <span className="flex gap-[7px]">
              <MockIconButton>
                <ChevronLeftIcon size={12} />
              </MockIconButton>
              <MockIconButton>
                <ChevronRightIcon size={12} />
              </MockIconButton>
            </span>
          }
        />
        <DayTotalsCard totals={totals} instant={instant} />
        <FoodStreak />
      </Rise>

      <Rise order={1} className="mt-2">
        <WaterCard ml={DEMO.food.waterMl} instant={instant} />
      </Rise>

      {meals.map((meal, i) => (
        <Rise key={meal.meal} order={2 + i} anchor={meal.meal} className="mt-2">
          <MealCard
            meal={meal.meal}
            entries={meal.entries}
            offer={meal.offer}
            tap={meal.tap === beat}
            pop={beat === MEALS_IN_VIEW ? i * POP_STEP_MS : null}
            instant={instant}
          />
        </Rise>
      ))}

      <Rise order={2 + meals.length} className="mt-2">
        <MockButton>{t("tour.mock.nutrition.ideas")}</MockButton>
        <MockButton variant="ghost" className="mt-1">
          {t("tour.mock.nutrition.copyDay")}
        </MockButton>
        {/* Once the day holds a food: its card and its week's, to post. */}
        <MockButton variant="ghost" className="mt-1 gap-1.5">
          <ShareIcon size={13} className="shrink-0 text-ink-400" />
          {t("tour.mock.nutrition.shareDay")}
        </MockButton>
      </Rise>

      <Rise order={3 + meals.length}>
        <MockSection
          label={t("tour.mock.nutrition.phaseTargets")}
          hint={t("tour.mock.nutrition.phaseHint")}
          info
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
          <p className="mt-1 text-[10px] leading-[13px] text-ink-300">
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
          <p className="mt-2.5 text-[8.5px] leading-[12px] text-ink-300">
            {t("tour.mock.nutrition.carbsLever")}
          </p>
          <MockButton className="mt-3">
            {t("tour.mock.nutrition.weekPlan")}
          </MockButton>
          {/* A hold, never a tap, ends the phase; one line that truncates. */}
          <MockButton variant="danger" className="mt-1.5">
            <span className="min-w-0 truncate">
              {t("tour.mock.nutrition.endPhase")}
            </span>
          </MockButton>
        </MockCard>

        <p className="mt-3 text-[10px] leading-[13px] font-semibold text-ink-50">
          {t("tour.mock.nutrition.thisWeek")}
        </p>
        <p className="mt-0.5 mb-1.5 text-[8.5px] leading-[11px] text-ink-300">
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

        {/* A dietitian near you (`NearbyLinks`): a Maps search, nothing
            sent. The account's own `nearby.*` copy, which mirrors the app. */}
        <div className="mt-3">
          <MockLabel className="mb-1.5">{t("nearby.title")}</MockLabel>
          <span className="inline-flex min-h-[31px] items-center gap-1 rounded-full border border-ink-700 bg-ink-800 px-2.5 text-[10px] font-medium whitespace-nowrap text-ink-200">
            <MapPinIcon size={10} className="shrink-0 text-ink-400" />
            {t("nearby.nutritionist")}
          </span>
          <p className="mt-1.5 text-[8.5px] leading-[14px] text-ink-300">
            {t("nearby.note")}
          </p>
        </div>
      </Rise>

      {/* The week read back, after the day. */}
      <Rise order={4 + meals.length}>
        <NutritionReport grown={beat >= REPORTS} instant={instant} />
      </Rise>

      {/* The diary in and out, last and one row. */}
      <Rise order={5 + meals.length} anchor="foodData" className="mt-6">
        <div {...dataIn}>
          <FoodDataRow />
        </div>
      </Rise>
    </PhoneChrome>
  );
};
