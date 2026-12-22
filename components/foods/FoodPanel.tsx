"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { CopyNutritionButton } from "@/components/foods/CopyNutritionButton";
import { EnergySplit } from "@/components/foods/EnergySplit";
import { FoodShareDialog } from "@/components/foods/FoodShareDialog";
import { NutritionLabel } from "@/components/foods/NutritionLabel";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollHint } from "@/components/ui/ScrollHint";
import {
  amountText,
  formatNumber,
  servingText,
  unitLabel,
} from "@/lib/foods/amount-text";
import {
  amountSearch,
  chipsFor,
  choicesFor,
  defaultAmount,
  readAmount,
} from "@/lib/foods/amount-url";
import {
  type Amount,
  countIn,
  GRAM_UNIT,
  gramsOf,
  MAX_GRAMS,
  type PortionLabel,
  sameWeight,
} from "@/lib/foods/amounts";
import { type CopyPer100, scaleCopy } from "@/lib/foods/copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** What the panel draws of a food: never the catalogue, only this one. */
export type PanelFood = {
  name: string;
  per100: CopyPer100;
  /** The serving in g; null for a packaged label that states none (100 g). */
  servingG: number | null;
  /** Household portions in the page's language, lightest first. */
  portions: PortionLabel[];
  /** "USDA FoodData Central (SR Legacy)", "Open Food Facts (ODbL)". */
  source: string;
  sourceRecord?: string;
};

/** A shareable catalogue food: its id and the page it lives on. */
type Shareable = { id: string; path: string };

const parseCount = (raw: string): number | null => {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/**
 * A food at an amount: the amount picker (the app's chips, then a count and a
 * unit), the four headline numbers, the nutrition label, where the energy
 * comes from, and Copy (and Share, for a catalogue food) on top, so the
 * controls never move as the amount changes. A catalogue food mirrors its
 * amount into the URL (`lib/foods/amount-url.ts`) through the History API.
 *
 * Never reads the URL itself: without `initial` it is the Suspense fallback,
 * the food at its default amount in the prerendered HTML.
 */
export const FoodPanel = ({
  food,
  initial,
  share,
  copySubject,
}: {
  food: PanelFood;
  initial?: Amount;
  share?: Shareable;
  copySubject: string;
}) => {
  const { t, locale } = useI18n();
  const choices = useMemo(
    () => choicesFor(food.servingG, food.portions),
    [food.servingG, food.portions],
  );
  const chips = useMemo(
    () => chipsFor(food.servingG, food.portions),
    [food.servingG, food.portions],
  );
  const [amount, setAmountState] = useState<Amount>(
    initial ?? defaultAmount(choices),
  );
  const [field, setField] = useState(String(amount.count));
  const grams = gramsOf(amount) ?? 0;
  // A partial packaged label's unknown macro stays null, read "—".
  const values = scaleCopy(food.per100, grams);
  const search = amountSearch(amount, choices);
  const unitValue =
    choices.find((c) => sameWeight(c.unitG, amount.unitG))?.unitG ?? GRAM_UNIT;

  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (urlTimer.current) clearTimeout(urlTimer.current);
    },
    [],
  );

  const setAmount = (next: Amount, keepField = false) => {
    setAmountState(next);
    if (!keepField) setField(String(next.count));
    if (!share) return;
    const qs = amountSearch(next, choices);
    if (urlTimer.current) clearTimeout(urlTimer.current);
    urlTimer.current = setTimeout(() => {
      window.history.replaceState(
        null,
        "",
        qs ? `${share.path}?${qs}` : share.path,
      );
    }, 300);
  };

  const pickChip = (chipGrams: number, counted: boolean) =>
    setAmount(
      counted
        ? { count: 1, unitG: chipGrams }
        : { count: chipGrams, unitG: GRAM_UNIT },
    );

  const pickUnit = (raw: string) => {
    const unitG = Number(raw);
    const unit = choices.find((c) => sameWeight(c.unitG, unitG));
    if (!unit || !grams) return;
    setAmount({ count: countIn(grams, unit.unitG), unitG: unit.unitG });
  };

  const typeCount = (raw: string) => {
    setField(raw);
    const n = parseCount(raw);
    if (n == null || n * amount.unitG > MAX_GRAMS) return;
    setAmount({ ...amount, count: Math.round(n * 100) / 100 }, true);
  };

  const headline = [
    { key: "kcal", label: t("foods.kcal"), value: values.kcal, unit: "" },
    {
      key: "protein",
      label: t("foods.protein"),
      value: values.proteinG,
      unit: "g",
      dot: "bg-macro-protein",
    },
    {
      key: "carbs",
      label: t("foods.carbsShort"),
      value: values.carbsG,
      unit: "g",
      dot: "bg-macro-carbs",
    },
    {
      key: "fat",
      label: t("foods.fat"),
      value: values.fatG,
      unit: "g",
      dot: "bg-macro-fat",
    },
  ];

  const text = amountText(amount, choices, t, locale);
  const copyFood = {
    name: food.name,
    amountText: text,
    grams,
    per100: food.per100,
    source: food.source,
    sourceRecord: food.sourceRecord,
    url: share
      ? `${typeof window === "undefined" ? "" : window.location.origin}${share.path}${search ? `?${search}` : ""}`
      : undefined,
  };

  return (
    <section aria-label={t("foods.nutrition")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          className="min-w-0 font-mono text-sm text-ink-200"
          aria-live="polite"
        >
          {text}
        </p>
        <div className="flex items-center gap-2">
          <CopyNutritionButton food={copyFood} subject={copySubject} />
          {share && (
            <FoodShareDialog id={share.id} locale={locale} search={search} />
          )}
        </div>
      </div>

      <ScrollHint className="mt-4 grid grid-cols-1">
        <div
          role="group"
          aria-label={t("foods.amountChips")}
          className="flex scrollbar-none gap-2 overflow-x-auto"
        >
          {chips.map((chip) => {
            const counted = chip.named || Boolean(chip.label);
            const active =
              sameWeight(grams, chip.grams) &&
              (counted
                ? amount.count === 1
                : sameWeight(amount.unitG, GRAM_UNIT));
            return (
              <button
                key={chip.grams}
                type="button"
                aria-pressed={active}
                onClick={() => pickChip(chip.grams, counted)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
                  active
                    ? "border-brand/50 bg-brand/10 text-ink-50"
                    : "border-ink-600 bg-ink-850 text-ink-300 hover:text-ink-50",
                )}
              >
                {servingText(chip, t, locale)}
              </button>
            );
          })}
        </div>
      </ScrollHint>

      <div className="mt-3 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2">
        <label className="sr-only" htmlFor="food-count">
          {t("foods.count.label")}
        </label>
        <input
          id="food-count"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={field}
          onChange={(e) => typeCount(e.target.value)}
          onBlur={() => setField(String(amount.count))}
          className="h-11 w-full rounded-field border border-ink-600 bg-ink-900 px-4 text-right font-mono text-base text-ink-50 focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none"
        />
        <Select value={String(unitValue)} onValueChange={pickUnit}>
          <SelectTrigger
            aria-label={t("foods.unit")}
            className="text-base sm:text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {choices.map((unit) => (
              <SelectItem key={unit.unitG} value={String(unit.unitG)}>
                {unitLabel(unit, t, locale)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {headline.map((stat) => (
          <div
            key={stat.key}
            className="rounded-xl border border-ink-600 bg-ink-850 px-3.5 py-3"
          >
            <dt className="flex items-center gap-1.5 font-mono text-xs tracking-wide text-ink-400 uppercase">
              {stat.dot && (
                <span
                  aria-hidden
                  className={cn("h-2 w-2 rounded-full", stat.dot)}
                />
              )}
              {stat.label}
            </dt>
            <dd className="mt-1 font-mono text-2xl font-semibold text-ink-50">
              {stat.value == null ? "—" : formatNumber(stat.value, locale, 1)}
              {stat.value != null && stat.unit && (
                <span className="ml-1 text-sm text-ink-400">{stat.unit}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5">
        <NutritionLabel
          grams={grams}
          amountLabel={t("foods.gramsAmount", {
            g: formatNumber(grams, locale, 1),
          })}
          per100={food.per100}
          t={t}
          locale={locale}
        />
      </div>

      {food.per100.proteinG != null &&
        food.per100.carbsG != null &&
        food.per100.fatG != null && (
          <EnergySplit
            per100={{
              proteinG: food.per100.proteinG,
              carbsG: food.per100.carbsG,
              fatG: food.per100.fatG,
            }}
            t={t}
            className="mt-8"
          />
        )}
    </section>
  );
};

/** Seeds the amount from the URL, so a shared link lands on it. Lives apart
 * from the panel because `useSearchParams` renders in the browser only. */
export const FoodPanelFromUrl = (props: {
  food: PanelFood;
  share: Shareable;
  copySubject: string;
}) => {
  const params = useSearchParams();
  const choices = choicesFor(props.food.servingG, props.food.portions);
  return (
    <FoodPanel {...props} initial={readAmount((k) => params.get(k), choices)} />
  );
};
