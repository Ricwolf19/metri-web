import { energyShares } from "@/lib/foods/amounts";
import type { TFunction } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

/**
 * Where a food's calories come from, as the app's food card draws it: protein
 * and carbs at 4 kcal a gram, fat at 9, as one bar in the macro colours. The
 * same for any amount, so it reads per 100 g. No hooks.
 */
export const EnergySplit = ({
  per100,
  t,
  className,
}: {
  per100: { proteinG: number; carbsG: number; fatG: number };
  t: TFunction;
  className?: string;
}) => {
  const shares = energyShares(per100);
  const parts = [
    {
      key: "protein",
      label: t("foods.protein"),
      pct: shares.protein,
      fill: "bg-macro-protein",
    },
    {
      key: "carbs",
      label: t("foods.carbs"),
      pct: shares.carbs,
      fill: "bg-macro-carbs",
    },
    {
      key: "fat",
      label: t("foods.fat"),
      pct: shares.fat,
      fill: "bg-macro-fat",
    },
  ];
  return (
    <div className={className}>
      <h2 className="text-lg font-semibold text-ink-50">
        {t("foods.energySplit")}
      </h2>
      <p className="mt-1 text-sm text-ink-400">{t("foods.energySplitHint")}</p>
      <div
        aria-hidden
        className="mt-4 flex h-3.5 w-full gap-0.5 overflow-hidden rounded-full bg-ink-800"
      >
        {parts.map((p) =>
          p.pct > 0 ? (
            <div
              key={p.key}
              className={cn("first:rounded-l-full last:rounded-r-full", p.fill)}
              style={{ width: `${p.pct}%` }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {parts.map((p) => (
          <li
            key={p.key}
            className="flex items-center gap-1.5 text-sm text-ink-300"
          >
            <span
              aria-hidden
              className={cn("h-2.5 w-2.5 rounded-full", p.fill)}
            />
            {p.label} <span className="font-mono text-ink-100">{p.pct}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
