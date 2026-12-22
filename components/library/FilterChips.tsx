"use client";

import Link from "next/link";

import { XIcon } from "@/components/icons";
import { ScrollHint } from "@/components/ui/ScrollHint";
import { useT } from "@/lib/i18n";

/** An active filter: its words, and how to take it off (a link when that is
 * another page, as leaving a food category is). */
export type ActiveFilter = {
  id: string;
  label: string;
  href?: string;
  onRemove?: () => void;
};

const chip =
  "inline-flex h-8 max-w-56 shrink-0 items-center gap-1.5 rounded-full border border-brand/35 bg-brand/10 pr-2 pl-3 text-sm text-ink-50 transition-colors hover:border-brand/60 hover:bg-brand/15 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none";

/**
 * The active filters over a library's results, one removable chip each, then
 * "Clear all": one line that scrolls under `ScrollHint`'s fades, never wraps.
 */
export const FilterChips = ({
  filters,
  clearHref,
  onClear,
}: {
  filters: ActiveFilter[];
  clearHref?: string;
  onClear?: () => void;
}) => {
  const t = useT();
  if (!filters.length) return null;
  const inner = (f: ActiveFilter) => (
    <>
      <span className="truncate">{f.label}</span>
      <XIcon size={14} className="shrink-0 text-ink-300" />
    </>
  );
  return (
    <ScrollHint className="grid min-w-0 flex-1 grid-cols-1">
      <ul className="relative flex scrollbar-none items-center gap-1.5 overflow-x-auto p-0.5">
        {filters.map((f) => {
          const label = t("library.removeFilter", { label: f.label });
          return (
            <li key={f.id} className="shrink-0">
              {f.href ? (
                <Link href={f.href} aria-label={label} className={chip}>
                  {inner(f)}
                </Link>
              ) : (
                <button
                  type="button"
                  aria-label={label}
                  onClick={f.onRemove}
                  className={chip}
                >
                  {inner(f)}
                </button>
              )}
            </li>
          );
        })}
        <li className="shrink-0">
          {clearHref ? (
            <Link
              href={clearHref}
              className="inline-flex h-8 items-center rounded-full px-2.5 text-sm font-medium text-ink-300 underline-offset-4 hover:text-ink-50 hover:underline focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
            >
              {t("library.clearAll")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-8 items-center rounded-full px-2.5 text-sm font-medium text-ink-300 underline-offset-4 hover:text-ink-50 hover:underline focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
            >
              {t("library.clearAll")}
            </button>
          )}
        </li>
      </ul>
    </ScrollHint>
  );
};
