import { formatNumber } from "@/lib/foods/amount-text";
import { kilojoules } from "@/lib/foods/amounts";
import { type CopyPer100, scaleCopy } from "@/lib/foods/copy";
import type { Locale, TFunction } from "@/lib/i18n/config";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

type Row = {
  key: keyof CopyPer100;
  name: TranslationKey;
  indent?: boolean;
  unit?: "mg";
  /** Left out where the source doesn't know it (the label's extras). */
  optional?: boolean;
};

/** The app's label rows, in its order (app `NutritionLabel`'s `ROWS`). */
const ROWS: Row[] = [
  { key: "proteinG", name: "foods.protein" },
  { key: "carbsG", name: "foods.carbs" },
  { key: "fiberG", name: "foods.fiber", indent: true },
  { key: "sugarsG", name: "foods.sugars", indent: true, optional: true },
  { key: "fatG", name: "foods.fat" },
  { key: "satFatG", name: "foods.satFat", indent: true, optional: true },
  { key: "sodiumMg", name: "foods.sodium", unit: "mg", optional: true },
];

/**
 * A food's nutrition label as the app draws it: energy in kcal with kJ under
 * it, protein, carbohydrates with fiber and sugars indented, fat with its
 * saturated fat, and sodium, for the amount and per 100 g (no second column
 * when the amount is 100 g). An extra the source doesn't list is left out; a
 * fiber nobody stated reads "—", never 0. No hooks: it draws in a server page
 * or inside a client panel, from the `t` it's handed.
 */
export const NutritionLabel = ({
  grams,
  amountLabel,
  per100,
  t,
  locale,
}: {
  grams: number;
  /** The amount column's head ("158 g"). */
  amountLabel: string;
  per100: CopyPer100;
  t: TFunction;
  locale: Locale;
}) => {
  const columns = [
    { head: amountLabel, values: scaleCopy(per100, grams) },
    ...(grams === 100
      ? []
      : [
          {
            head: t("foods.gramsAmount", { g: 100 }),
            values: scaleCopy(per100, 100),
          },
        ]),
  ];
  const rows = ROWS.filter((r) => !r.optional || per100[r.key] != null);
  const value = (row: Row, v: CopyPer100) => {
    const n = v[row.key];
    if (n == null) return "—";
    return row.unit === "mg"
      ? `${formatNumber(n, locale, 0)} mg`
      : `${formatNumber(n, locale, 1)} g`;
  };

  return (
    <div className="rounded-card border border-ink-600 bg-ink-800 px-4 py-3 sm:px-5">
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{t("foods.nutrition")}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="w-[42%] pb-2 font-mono text-xs font-medium tracking-wide text-ink-400 uppercase"
            >
              {t("foods.amount")}
            </th>
            {columns.map((c) => (
              <th
                key={c.head}
                scope="col"
                className="truncate pb-2 text-right font-mono text-xs font-medium tracking-wide text-ink-400"
              >
                {c.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-ink-700">
            <th
              scope="row"
              className="py-2.5 text-base font-semibold text-ink-100 sm:text-sm"
            >
              {t("foods.energy")}
            </th>
            {columns.map((c) => (
              <td key={c.head} className="py-2.5 text-right align-top">
                <span className="block font-mono text-base text-ink-50 sm:text-sm">
                  {formatNumber(c.values.kcal, locale, 0)} kcal
                </span>
                <span className="block font-mono text-xs text-ink-400">
                  {formatNumber(kilojoules(c.values.kcal), locale, 0)} kJ
                </span>
              </td>
            ))}
          </tr>
          {rows.map((row) => (
            <tr key={row.key} className="border-t border-ink-700">
              <th
                scope="row"
                className={cn(
                  "py-2.5 text-base sm:text-sm",
                  row.indent
                    ? "pl-4 font-normal text-ink-300"
                    : "font-semibold text-ink-100",
                )}
              >
                {t(row.name)}
              </th>
              {columns.map((c) => (
                <td
                  key={c.head}
                  className="py-2.5 text-right font-mono text-base text-ink-50 sm:text-sm"
                >
                  {value(row, c.values)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
