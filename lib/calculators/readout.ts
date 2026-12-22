import type { CalcChart, CalcResult } from "@/lib/calculators/types";

type Result = NonNullable<CalcResult>;
type Rows = NonNullable<Result["rows"]>;

/** The number in a shown value, its unit and spaces dropped:
 * "1,780 kcal" and "1,780" are the same figure. */
const figure = (shown: string) => shown.replace(/[^\d.,–-]/g, "");

/**
 * A result as the landing's readout says it, each number once: a detail row
 * whose number a bar of the chart already shows folds into that bar, and its
 * label, the more precise one ("Cut (−10%)" over "Cut", "95% · 2" over
 * "95%"), names the bar. TDEE's BMR, cut and bulk rows and 1RM's percentage
 * rows fold away; a row the chart doesn't show (BMI's healthy range,
 * protein's per meal) stays a row. A chart that isn't bars keeps every row.
 */
export const foldRows = (
  result: Result,
): { chart: CalcChart | undefined; rows: Rows } => {
  const { chart } = result;
  const rows = result.rows ?? [];
  if (chart?.kind !== "bars") return { chart, rows };
  const bars = [...chart.bars];
  const taken = new Set<number>();
  const left = rows.filter((row) => {
    const at = bars.findIndex(
      (bar, i) => !taken.has(i) && figure(bar.display) === figure(row.value),
    );
    if (at === -1) return true;
    taken.add(at);
    bars[at] = { ...bars[at], labelKey: row.labelKey, label: row.label };
    return false;
  });
  return { chart: { ...chart, bars }, rows: left };
};
