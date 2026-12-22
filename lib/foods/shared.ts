import "server-only";

import { createT, isLocale, type Locale } from "@/lib/i18n/config";

import { amountText } from "./amount-text";
import { amountSearch, choicesFor, readAmount } from "./amount-url";
import { gramsOf } from "./amounts";
import { catalogFood, foodName } from "./catalog";
import { scaleCopy } from "./copy";
import { foodPath, packagedPath } from "./library";
import { packagedById, packagedPanel } from "./packaged-view";
import type { FoodCategory } from "./types";
import { panelFood } from "./view";

/** What a shared food is, apart from its numbers: a catalogue food on its
 * shelf, or a packaged product (`off:<code>`) with its brand. */
type SharedKind =
  | { kind: "catalog"; category: FoodCategory }
  | { kind: "packaged"; code: string; brand: string | null; perMl: boolean };

const resolve = (id: string, locale: Locale) => {
  const food = catalogFood(id);
  if (food)
    return {
      panel: panelFood(food, locale),
      name: foodName(food, locale),
      path: foodPath(id, locale),
      what: { kind: "catalog", category: food.category } as SharedKind,
    };
  const row = packagedById(id);
  if (!row || row.kcal == null) return null;
  return {
    panel: packagedPanel(row, locale),
    name: row.name,
    path: packagedPath(row.code, locale),
    what: {
      kind: "packaged",
      code: row.code,
      brand: row.brand,
      perMl: row.perMl,
    } as SharedKind,
  };
};

/**
 * A shared food at an amount, as `/s/food/<id>` and `/og/food` read it from
 * the query (`locale` and the amount's params, `amount-url.ts`): a catalogue
 * food, or a packaged product by `off:<code>`. Null for an id neither has.
 * A packaged label's unknown macro stays null.
 */
export const sharedFood = (
  id: string,
  get: (key: string) => string | null | undefined,
) => {
  const raw = get("locale");
  const locale: Locale = isLocale(raw) ? raw : "en";
  const found = resolve(id, locale);
  if (!found) return null;
  const t = createT(locale);
  const { panel } = found;
  const choices = choicesFor(panel.servingG, panel.portions);
  const amount = readAmount(get, choices);
  const grams = gramsOf(amount) ?? 100;
  const search = amountSearch(amount, choices);
  const query = new URLSearchParams(search);
  query.set("id", id);
  query.set("locale", locale);
  return {
    ...found.what,
    path: found.path,
    locale,
    t,
    name: found.name,
    per100: panel.per100,
    amount: amountText(amount, choices, t, locale),
    grams,
    values: scaleCopy(panel.per100, grams),
    href: `${found.path}${search ? `?${search}` : ""}`,
    ogImage: `/og/food?${query.toString()}`,
  };
};
