"use client";

import type { ComponentType, ReactNode } from "react";

import {
  ChatIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CutleryIcon,
  EditIcon,
  type IconProps,
  PlusIcon,
  ScanBarcodeIcon,
  StarIcon,
  ZapIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import {
  MockChip,
  MockIconButton,
  MockSearchField,
  MockSegmented,
  MockSheet,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

const FOOD = DEMO.food.items;
type FoodId = keyof typeof FOOD;

/** The food the loop logs: a favourite, so it leads History. */
const LOGGED: FoodId = "chicken";
/** History: the favourites first, each starred, then what was logged,
 * newest first, a food once (`FoodPicker`'s `history`). */
const FAVORITES: FoodId[] = [LOGGED, "oats"];
const RECENT: FoodId[] = ["granola", "almonds", "pasta", "egg"];
const HISTORY = [...FAVORITES, ...RECENT];

/** My foods, Meals: the persona's saved meals, each logged whole by its +. */
const SAVED: { name: TranslationKey; foods: FoodId[] }[] = [
  { name: "tour.mock.log.savedBreakfast", foods: ["oats", "egg"] },
  { name: "tour.mock.log.savedLunch", foods: ["pasta", "chicken"] },
];

/** The ways to log without the list (`FoodLogger`'s `actions`), three to a
 * row: the barcode, a meal said in words, a quick add, a new food and the
 * meal ideas. */
const ACTIONS: { key: TranslationKey; icon: ComponentType<IconProps> }[] = [
  { key: "tour.mock.log.scan", icon: ScanBarcodeIcon },
  { key: "tour.mock.log.describe", icon: ChatIcon },
  { key: "tour.mock.log.quick", icon: ZapIcon },
  { key: "tour.mock.log.newFood", icon: EditIcon },
  { key: "tour.mock.log.ideas", icon: CutleryIcon },
];

/** History | Search | My foods: the index of My foods. */
const MINE_TAB = 2;

/** What My foods shows, picked by the chips under the tabs, and the view
 * each chip opens (the loop never opens the recipes). */
const KINDS: { key: TranslationKey; view?: FoodLogView }[] = [
  { key: "tour.mock.log.chipFoods", view: "foods" },
  { key: "tour.mock.log.chipMeals", view: "meals" },
  { key: "tour.mock.log.chipRecipes" },
];

/** A calorie count as a share of the phase's target, in whole percent. */
const share = (kcal: number) => Math.round((kcal / DEMO.phase.kcal) * 100);

/** A catalogue name as a row titles it (`foodTitle`): the food, then the
 * text after its first comma as the variant. */
const titleOf = (name: string) => {
  const comma = name.indexOf(",");
  return comma < 0
    ? { name, variant: null }
    : { name: name.slice(0, comma), variant: name.slice(comma + 1).trim() };
};

/** A row's lime + (a check once logged); `tap` draws the finger on it. */
const LogButton = ({ logged, tap }: { logged: boolean; tap: boolean }) => (
  <MockIconButton tone="tint" className="relative mr-1.5">
    {logged ? (
      <CheckIcon size={11} className="animate-check-in" />
    ) : (
      <PlusIcon size={11} />
    )}
    {tap && <MockTap size="sm" />}
  </MockIconButton>
);

/** One row as a slice of the list's card, a hairline over all but the
 * first. */
const Slice = ({
  first,
  children,
}: {
  first: boolean;
  children: ReactNode;
}) => (
  <div
    className={cn(
      "flex min-h-[31px] items-center py-2",
      !first && "border-t border-ink-700",
    )}
  >
    {children}
  </div>
);

/**
 * One food in the add sheet (`FoodRow`): a favourite's star, its name with
 * the variant in parentheses (" · Mine" for an own food), the amount last
 * logged in lime with the ▾ that cycles its amounts, its calories and their
 * share of the phase's target, the + that logs it and stays, and the
 * chevron to its detail.
 */
const FoodRow = ({
  title,
  grams,
  kcal,
  first,
  favorite = false,
  mine = false,
  logged = false,
  tap = false,
}: {
  title: string;
  grams: number;
  kcal: number;
  first: boolean;
  favorite?: boolean;
  mine?: boolean;
  logged?: boolean;
  tap?: boolean;
}) => {
  const t = useT();
  const { name, variant } = titleOf(title);
  return (
    <Slice first={first}>
      <span className="min-w-0 flex-1 pr-2">
        <span className="flex items-start">
          {favorite && (
            <StarIcon size={10} className="mt-0.5 mr-1 shrink-0 text-brand" />
          )}
          <span className="line-clamp-2 text-[11px] leading-[14px] text-ink-50">
            {name}
            {variant && <span className="text-ink-400"> ({variant})</span>}
            {mine && (
              <span className="text-ink-400">
                {" "}
                · {t("tour.mock.log.mineTag")}
              </span>
            )}
          </span>
        </span>
        <span className="mt-0.5 flex items-center text-[9.5px] leading-[12px]">
          <span className="mr-1.5 flex items-center font-semibold text-brand">
            {grams} g
            <ChevronDownIcon size={10} />
          </span>
          <span className="text-ink-400">
            {t("tour.mock.log.kcalShare", { n: kcal, pct: share(kcal) })}
          </span>
        </span>
      </span>
      <LogButton logged={logged} tap={tap} />
      <ChevronRightIcon size={11} className="shrink-0 text-ink-400" />
    </Slice>
  );
};

/** A saved meal in My foods (`SavedMealRow`): its name, how many foods and
 * their calories with their share of the target, the + that logs all of it
 * and the chevron to the meal. */
const SavedMealRow = ({
  name,
  foods,
  first,
}: {
  name: TranslationKey;
  foods: FoodId[];
  first: boolean;
}) => {
  const t = useT();
  const kcal = foods.reduce((sum, id) => sum + FOOD[id].kcal, 0);
  return (
    <Slice first={first}>
      <span className="min-w-0 flex-1 pr-2">
        <span className="line-clamp-2 text-[11px] leading-[14px] text-ink-50">
          {t(name)}
        </span>
        <span className="mt-0.5 block text-[9.5px] leading-[12px] text-ink-400">
          {t("tour.mock.nutrition.foodsLine", { n: foods.length, kcal })} ·{" "}
          {t("tour.mock.log.ofTarget", { pct: share(kcal) })}
        </span>
      </span>
      <LogButton logged={false} tap={false} />
      <ChevronRightIcon size={11} className="shrink-0 text-ink-400" />
    </Slice>
  );
};

/** Which list the sheet shows: History, or My foods with its foods or its
 * saved meals. */
export type FoodLogView = "history" | "foods" | "meals";

/** What a finger presses: the chicken's +, the My foods tab or the Meals
 * chip. */
export type FoodLogTap = "food" | "mine" | "meals";

/**
 * A meal's + on the Nutrition tab (the app's `AddFoodSheet` around
 * `FoodPicker`): the food search over the diary, at its 80 % stop with the
 * chevron that takes it to full height. Top to bottom: the meal it logs to
 * (▾ switches it) and the day, the search, History | Search | My foods (My
 * foods with its Foods | Meals | Recipes chips), then one list: the ways to
 * log without the list, three to a row, the tab's rows as slices of one
 * card, and the catalogue's credit (not under My foods).
 *
 * `view` picks the list; `tap` draws the finger on the chicken's +, the My
 * foods tab or the Meals chip; `logged` turns the chicken's + to a check.
 */
export const FoodLogSheet = ({
  shown,
  view,
  tap,
  logged,
  instant,
}: {
  shown: boolean;
  view: FoodLogView;
  tap: FoodLogTap | null;
  logged: boolean;
  instant: boolean;
}) => {
  const t = useT();
  const onMyFoods = view !== "history";
  return (
    <MockSheet shown={shown} instant={instant} resizable className="h-[80%]">
      <div className="flex min-h-0 flex-1 flex-col px-3.5">
        <div className="mb-2 flex min-h-[26px] items-center">
          <span className="flex min-w-0 shrink items-center">
            <span className="truncate text-[14px] leading-[19px] font-bold text-ink-50">
              {t("tour.mock.nutrition.lunch")}
            </span>
            <ChevronDownIcon size={14} className="ml-1 shrink-0 text-brand" />
          </span>
          <span className="ml-auto shrink-0 pl-2 text-[10px] text-ink-400">
            {t("tour.mock.nutrition.today")}
          </span>
        </div>
        <MockSearchField placeholder={t("tour.mock.log.search")} />
        <MockSegmented
          className="mt-2"
          options={[
            t("tour.mock.log.history"),
            t("tour.mock.log.searchTab"),
            t("tour.mock.log.mine"),
          ]}
          value={onMyFoods ? MINE_TAB : 0}
          tap={tap === "mine" ? MINE_TAB : null}
          instant={instant}
        />
        {onMyFoods && (
          <div className="mt-2 flex gap-1.5">
            {KINDS.map((kind) => (
              <span key={kind.key} className="relative">
                <MockChip
                  label={t(kind.key)}
                  active={kind.view === view}
                  instant={instant}
                />
                {tap === "meals" && kind.view === "meals" && (
                  <MockTap size="sm" />
                )}
              </span>
            ))}
          </div>
        )}
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div className="pb-3">
            <div className="mt-2 mb-2 flex flex-wrap gap-1.5">
              {ACTIONS.map(({ key, icon: Icon }) => (
                <span
                  key={key}
                  className="flex min-h-[45px] grow basis-[30%] flex-col items-center justify-center rounded-[7px] border border-ink-600 bg-ink-800 px-1.5 py-2"
                >
                  <Icon size={15} className="shrink-0 text-brand" />
                  <span className="mt-1 text-center text-[9.5px] leading-[12px] font-semibold text-ink-50">
                    {t(key)}
                  </span>
                </span>
              ))}
            </div>
            <div className="rounded-[7px] border border-ink-600 bg-ink-800 px-3 py-0.5">
              {view === "history" &&
                HISTORY.map((id, i) => (
                  <FoodRow
                    key={id}
                    title={t(`tour.mock.nutrition.${id}`)}
                    grams={FOOD[id].grams}
                    kcal={FOOD[id].kcal}
                    first={i === 0}
                    favorite={FAVORITES.includes(id)}
                    logged={id === LOGGED && logged}
                    tap={id === LOGGED && tap === "food"}
                  />
                ))}
              {view === "foods" && (
                <FoodRow
                  title={t("tour.mock.log.ownBar")}
                  grams={DEMO.food.ownBar.grams}
                  kcal={DEMO.food.ownBar.kcal}
                  first
                  mine
                />
              )}
              {view === "meals" &&
                SAVED.map((meal, i) => (
                  <SavedMealRow
                    key={meal.name}
                    name={meal.name}
                    foods={meal.foods}
                    first={i === 0}
                  />
                ))}
            </div>
            {!onMyFoods && (
              <p className="mt-4 text-center text-[8.5px] leading-[11px] text-ink-400">
                {t("tour.mock.log.credit")}
              </p>
            )}
          </div>
        </div>
      </div>
    </MockSheet>
  );
};
