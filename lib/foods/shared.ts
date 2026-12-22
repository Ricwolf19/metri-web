import "server-only";

import { createT, isLocale, type Locale } from "@/lib/i18n/config";

import { amountText } from "./amount-text";
import { amountSearch, readAmount } from "./amount-url";
import { gramsOf, scale, unitChoices } from "./amounts";
import { catalogFood, foodName } from "./catalog";
import { foodPath } from "./library";
import { panelFood } from "./view";

/**
 * A shared food at an amount, as `/s/food/<id>` and `/og/food` read it from
 * the query (`locale` and the amount's params, `amount-url.ts`). Null for an
 * id the catalogue doesn't have.
 */
export const sharedFood = (
  id: string,
  get: (key: string) => string | null | undefined,
) => {
  const food = catalogFood(id);
  if (!food) return null;
  const raw = get("locale");
  const locale: Locale = isLocale(raw) ? raw : "en";
  const t = createT(locale);
  const panel = panelFood(food, locale);
  const choices = unitChoices(panel.servingG, panel.portions);
  const amount = readAmount(get, choices);
  const grams = gramsOf(amount) ?? 100;
  const search = amountSearch(amount, choices);
  const query = new URLSearchParams(search);
  query.set("id", id);
  query.set("locale", locale);
  return {
    food,
    locale,
    t,
    name: foodName(food, locale),
    category: food.category,
    amount: amountText(amount, choices, t, locale),
    grams,
    values: scale(food, grams),
    href: `${foodPath(id, locale)}${search ? `?${search}` : ""}`,
    ogImage: `/og/food?${query.toString()}`,
  };
};
