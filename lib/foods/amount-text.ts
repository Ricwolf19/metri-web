import { intlLocale, type Locale, type TFunction } from "@/lib/i18n/config";

import {
  type Amount,
  gramsOf,
  sameWeight,
  type Serving,
  type UnitChoice,
} from "./amounts";

/**
 * How the amounts read, in the app's words (app `servingText`, `unitLabel`,
 * `amountText`): "1 cup (158 g)", "2 × 1 cup (316 g)", "1 serving (150 g)",
 * "2 servings (300 g)", "150 g". The portions arrive already in the page's
 * language (`portionText`, server-side).
 */

const formats = new Map<string, Intl.NumberFormat>();

/** A number in the page's language, to at most `max` decimals. */
export const formatNumber = (
  value: number,
  locale: Locale,
  max = 1,
): string => {
  const key = `${locale}:${max}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(intlLocale(locale), {
      maximumFractionDigits: max,
    });
    formats.set(key, format);
  }
  return format.format(value);
};

/** A chip's label (app `servingText`). */
export const servingText = (
  serving: Serving,
  t: TFunction,
  locale: Locale,
): string => {
  const g = formatNumber(serving.grams, locale);
  if (serving.label)
    return t("foods.portionAmount", { portion: serving.label, g });
  return serving.named
    ? t("foods.oneServing", { g })
    : t("foods.gramsAmount", { g });
};

/** A unit as the picker lists it (app `unitLabel`): "1 cup (158 g)", "Servings (150 g)", "Grams". */
export const unitLabel = (
  unit: UnitChoice,
  t: TFunction,
  locale: Locale,
): string => {
  const g = formatNumber(unit.unitG, locale);
  if (unit.kind === "grams") return t("foods.unitGrams");
  return unit.kind === "portion"
    ? t("foods.portionAmount", { portion: unit.label, g })
    : t("foods.unitServing", { g });
};

/** An amount in words (app `amountText`): "2 × 1 cup (316 g)", "150 g". */
export const amountText = (
  amount: Amount,
  choices: readonly UnitChoice[],
  t: TFunction,
  locale: Locale,
): string => {
  const grams = gramsOf(amount) ?? 0;
  const g = formatNumber(grams, locale);
  const unit = choices.find(
    (c) => c.kind !== "grams" && sameWeight(c.unitG, amount.unitG),
  );
  if (!unit || unit.kind === "grams") return t("foods.gramsAmount", { g });
  const n = formatNumber(amount.count, locale, 2);
  if (unit.kind === "serving")
    return amount.count === 1
      ? t("foods.oneServing", { g })
      : t("foods.servingsAmount", { n, g });
  return amount.count === 1
    ? t("foods.portionAmount", { portion: unit.label, g })
    : t("foods.portionCount", { n, portion: unit.label, g });
};
