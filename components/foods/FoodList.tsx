import Link from "next/link";

import { formatNumber } from "@/lib/foods/amount-text";
import { foodTitle } from "@/lib/foods/amounts";
import type { Locale, TFunction } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/** One food as a list shows it: its name and variant, and 100 g's numbers. */
export type FoodRow = {
  id: string;
  href: string;
  name: string;
  kcal: number;
  /** Null where a packaged label doesn't state it: reads "—". */
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  /** A quiet word after the variant (the category, in a list across them;
   * a packaged product's brand). */
  tag?: string;
};

/** The number a sort orders by, lit in every row. */
export type FoodColumn = "kcal" | "protein" | null;

const grid =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 sm:grid-cols-[minmax(0,1fr)_repeat(4,4.25rem)]";

/**
 * A list of foods (a library page, the search's hits, a food's neighbours):
 * a table to scan from `sm` up (the name with its variant, then kcal,
 * protein, carbs and fat per 100 g in columns under one header), a phone's
 * row the name beside its kcal, the variant and the macros under the name. The column a
 * sort orders by is lit. A whole row is the link. No hooks.
 */
export const FoodList = ({
  rows,
  t,
  locale,
  highlight = null,
  head = true,
}: {
  rows: FoodRow[];
  t: TFunction;
  locale: Locale;
  highlight?: FoodColumn;
  head?: boolean;
}) => {
  const num = (column: FoodColumn) =>
    cn(
      "text-right font-mono text-sm tabular-nums",
      column && highlight === column
        ? "font-semibold text-ink-50"
        : "text-ink-300",
    );
  const unit = (v: string) => (v === "—" ? t("foods.copy.unknown") : `${v} g`);
  return (
    <div className="overflow-hidden rounded-card border border-ink-600 bg-ink-800">
      {head && (
        <div
          aria-hidden
          className={cn(
            grid,
            "border-b border-ink-700 bg-ink-850 px-4 py-2 font-mono text-[11px] tracking-wider text-ink-400 uppercase sm:px-5",
          )}
        >
          <span>
            {t("foods.listFood")}{" "}
            <span className="normal-case">· {t("foods.per100")}</span>
          </span>
          <span className="text-right">kcal</span>
          <span className="hidden text-right sm:block">
            {t("foods.protein")}
          </span>
          <span className="hidden text-right sm:block">
            {t("foods.carbsShort")}
          </span>
          <span className="hidden text-right sm:block">{t("foods.fat")}</span>
        </div>
      )}
      <ul className="divide-y divide-ink-700">
        {rows.map((row) => {
          const title = foodTitle(row.name);
          const g = (v: number | null) =>
            v == null ? "—" : formatNumber(v, locale, 1);
          const p = g(row.proteinG);
          const c = g(row.carbsG);
          const f = g(row.fatG);
          const sub = [title.variant, row.tag].filter(Boolean).join(" · ");
          return (
            <li
              key={row.id}
              className={cn(
                grid,
                "relative px-4 py-2.5 transition-colors hover:bg-ink-750 has-[a:focus-visible]:bg-ink-750 sm:px-5",
              )}
            >
              <span className="min-w-0">
                <Link
                  href={row.href}
                  className="line-clamp-2 text-base font-medium [overflow-wrap:anywhere] text-ink-50 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand/55 focus-visible:after:ring-inset sm:block sm:truncate sm:text-sm"
                >
                  {title.name}
                </Link>
                {sub && (
                  <span className="mt-0.5 line-clamp-2 text-sm text-ink-400 sm:block sm:truncate sm:text-xs">
                    {sub}
                  </span>
                )}
                <span
                  aria-hidden
                  className="mt-0.5 block font-mono text-xs text-ink-400 sm:hidden"
                >
                  {t("foods.macroLine", { p, c, f })}
                </span>
                <span className="sr-only">
                  {formatNumber(row.kcal, locale, 0)} kcal, {t("foods.protein")}{" "}
                  {unit(p)}, {t("foods.carbs")} {unit(c)}, {t("foods.fat")}{" "}
                  {unit(f)}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(num("kcal"), "self-start sm:self-center")}
              >
                {formatNumber(row.kcal, locale, 0)}
              </span>
              <span
                aria-hidden
                className={cn(num("protein"), "hidden sm:block")}
              >
                {p}
              </span>
              <span aria-hidden className={cn(num(null), "hidden sm:block")}>
                {c}
              </span>
              <span aria-hidden className={cn(num(null), "hidden sm:block")}>
                {f}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
