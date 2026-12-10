"use client";

import { Segmented } from "@/components/ui/segmented";
import type { Units } from "@/lib/calculators/display-units";
import { useT } from "@/lib/i18n";

/** Metric / Imperial over a calculator's fields: a two-option `Segmented`.
 * The caller stores the choice (`storeUnits`), so every calculator shares it. */
export const UnitsToggle = ({
  value,
  onChange,
}: {
  value: Units;
  onChange: (units: Units) => void;
}) => {
  const t = useT();
  return (
    <Segmented
      value={value}
      onValueChange={onChange}
      options={[
        { value: "metric", label: t("calc.metric") },
        { value: "imperial", label: t("calc.imperial") },
      ]}
      aria-label={t("settings.units")}
      className="w-full max-w-xs"
    />
  );
};
