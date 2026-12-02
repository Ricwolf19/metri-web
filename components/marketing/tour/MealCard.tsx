"use client";

import { PlusIcon, XIcon } from "@/components/icons";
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

/**
 * The app's `MealBlock`: the meal's dot, its name, its running calories
 * (only once something is logged) and the lime "+", then one row per entry,
 * "Chicken breast, cooked" over "200 g · P 61 · C 0 · F 6", its calories and
 * the ×. An entry logged during the loop grows into place and slides in from
 * the right; the meal's calories roll with it.
 */
export const MealCard = ({
  meal,
  entries,
  tap,
  pop = null,
  instant,
}: {
  meal: MockMeal;
  entries: readonly MockEntry[];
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
            <span className="text-[8.5px] text-ink-400">
              <MockRoll value={kcal} animated={!instant} /> kcal
            </span>
          )}
          <MockIconButton tone="tint" className="relative">
            <PlusIcon size={11} />
            {tap && <MockTap className="-mt-4 -ml-4 h-8 w-8" />}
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
              "transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div
              className={cn(
                "mt-1.5 flex items-center border-t border-ink-700 pt-1.5",
                !logged && "translate-x-3",
                !instant &&
                  "transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              )}
            >
              <span className="min-w-0 flex-1 pr-1.5">
                <span className="block truncate text-[10px] leading-[13px] text-ink-100">
                  {t(food.name)}
                </span>
                <span className="block truncate text-[8px] leading-[10px] text-ink-500">
                  {food.grams} g ·{" "}
                  {t("tour.mock.nutrition.macroLine", {
                    p: Math.round(food.proteinG),
                    c: Math.round(food.carbsG),
                    f: Math.round(food.fatG),
                  })}
                </span>
              </span>
              <span className="mr-2 text-[10px] font-semibold text-ink-200">
                {food.kcal}
              </span>
              <XIcon size={10} className="shrink-0 text-ink-400" />
            </div>
          </div>
        </div>
      ))}
    </MockCard>
  );
};
