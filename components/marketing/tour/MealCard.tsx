"use client";

import {
  ChevronRightIcon,
  CopyIcon,
  MoreIcon,
  PlusIcon,
} from "@/components/icons";
import { EASE_OUT } from "@/components/marketing/tour/live";
import {
  MockCard,
  MockIconButton,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/** The diary's meals, Other included (the app's `MEALS`): each keeps its
 * series colour from its block here to its slice of the week's split. */
export const MOCK_MEALS = {
  breakfast: { key: "tour.mock.nutrition.breakfast", dot: "bg-meal-breakfast" },
  lunch: { key: "tour.mock.nutrition.lunch", dot: "bg-meal-lunch" },
  dinner: { key: "tour.mock.nutrition.dinner", dot: "bg-meal-dinner" },
  snack: { key: "tour.mock.nutrition.snacks", dot: "bg-meal-snack" },
  other: { key: "tour.mock.nutrition.other", dot: "bg-meal-other" },
} as const satisfies Record<string, { key: TranslationKey; dot: string }>;

export type MockMeal = keyof typeof MOCK_MEALS;

/** One diary entry as the app stores it: grams, calories and macros (one
 * decimal) frozen at the moment it was logged. */
export type MockFood = {
  name: TranslationKey;
  grams: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

/** A meal's entries, each with whether it is in the diary on this beat. */
export type MockEntry = { food: MockFood; logged: boolean };

/** The same meal the day before, offered while this one is still empty:
 * how many foods and their calories. */
export type MockOffer = { foods: number; kcal: number };

/**
 * The app's `MealBlock`: the meal's dot, its name, its running calories
 * and its ⋯ (copy to other days, save as a meal; both only once something
 * is logged) and the lime "+" that opens the food search over the diary,
 * then one row per entry, "Chicken breast, cooked" over "200 g · P 61 · C 0
 * · F 6", its calories and the chevron to its detail. An empty meal whose
 * day before had it offers that in one tap ("Same as yesterday"). An entry
 * logged during the loop grows into place and slides in from the right;
 * the meal's calories roll with it.
 */
export const MealCard = ({
  meal,
  entries,
  offer = null,
  tap,
  pop = null,
  instant,
}: {
  meal: MockMeal;
  entries: readonly MockEntry[];
  /** Yesterday's same meal, shown while this one is empty. */
  offer?: MockOffer | null;
  /** The beat a finger presses this meal's "+". */
  tap: boolean;
  /** Pops the meal's dot in, this many ms late; null holds it still. */
  pop?: number | null;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const kcal = entries.reduce(
    (sum, e) => sum + (e.logged ? e.food.kcal : 0),
    0,
  );
  const { key, dot } = MOCK_MEALS[meal];

  return (
    <MockCard className="py-2">
      <div className="flex items-center">
        <span
          className={cn(
            "mr-[7px] h-[7px] w-[7px] rounded-full",
            dot,
            pop !== null && "animate-check-in",
          )}
          style={pop ? { animationDelay: `${pop}ms` } : undefined}
        />
        <span className="min-w-0 flex-1 truncate pr-2 text-[11px] leading-[14px] font-semibold text-ink-50">
          {t(key)}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {kcal > 0 && (
            <>
              <span className="text-[8.5px] text-ink-400">
                <MockRoll value={kcal} animated={!instant} /> kcal
              </span>
              <MoreIcon size={13} className="text-ink-300" />
            </>
          )}
          <MockIconButton tone="tint" className="relative">
            <PlusIcon size={11} />
            {tap && <MockTap size="sm" />}
          </MockIconButton>
        </span>
      </div>

      {entries.map(({ food, logged }) => (
        <div
          key={food.name}
          className={cn(
            "grid",
            logged ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
            !instant &&
              cn(
                "transition-[grid-template-rows,opacity] duration-500",
                EASE_OUT,
              ),
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              className={cn(
                "mt-1.5 flex items-center border-t border-ink-700 pt-1.5",
                !logged && "translate-x-3",
                !instant && cn("transition-[translate] duration-500", EASE_OUT),
              )}
            >
              <span className="min-w-0 flex-1 pr-1.5">
                <span className="block truncate text-[10px] leading-[13px] text-ink-50">
                  {t(food.name)}
                </span>
                <span className="block truncate text-[8px] leading-[10px] text-ink-400">
                  {food.grams} g ·{" "}
                  {t("tour.mock.nutrition.macroLine", {
                    p: Math.round(food.proteinG),
                    c: Math.round(food.carbsG),
                    f: Math.round(food.fatG),
                  })}
                </span>
              </span>
              <span className="mr-1.5 text-[10px] font-semibold text-ink-50">
                {food.kcal}
              </span>
              <ChevronRightIcon size={11} className="shrink-0 text-ink-400" />
            </div>
          </div>
        </div>
      ))}

      {offer && kcal === 0 && (
        <div className="mt-1.5 flex items-center border-t border-ink-700 pt-1.5">
          <CopyIcon size={12} className="shrink-0 text-brand" />
          <span className="ml-2 min-w-0 flex-1">
            <span className="block truncate text-[10px] leading-[13px] font-semibold text-ink-50">
              {t("tour.mock.nutrition.sameAsYesterday")}
            </span>
            <span className="block truncate text-[8.5px] leading-[11px] text-ink-400">
              {t("tour.mock.nutrition.foodsLine", {
                n: offer.foods,
                kcal: offer.kcal,
              })}
            </span>
          </span>
        </div>
      )}
    </MockCard>
  );
};
