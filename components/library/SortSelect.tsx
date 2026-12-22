"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useT } from "@/lib/i18n";

/** A library's order: "Sort: Most protein", the value truncating on a phone. */
export const SortSelect = <V extends string>({
  value,
  options,
  onChange,
}: {
  value: V;
  options: readonly { value: V; label: string }[];
  onChange: (value: V) => void;
}) => {
  const t = useT();
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        const found = options.find((o) => o.value === next);
        if (found) onChange(found.value);
      }}
    >
      <SelectTrigger
        aria-label={t("library.sort")}
        className="text-base sm:text-sm"
      >
        <span className="text-ink-400">{t("library.sort")}:</span>{" "}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
