"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { ChevronRightIcon } from "@/components/icons";
import {
  type ActiveFilter,
  FilterChips,
} from "@/components/library/FilterChips";
import { FilterGroup, FilterOption } from "@/components/library/FilterGroup";
import { LibrarySearch } from "@/components/library/LibrarySearch";
import { LibraryShell } from "@/components/library/LibraryShell";
import { SortSelect } from "@/components/library/SortSelect";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import type { TFunction } from "@/lib/i18n/config";
import { haystackMatches, searchHaystack, searchQuery } from "@/lib/search";
import type { Equipment } from "@/lib/training/catalog";
import {
  EQUIPMENT_KEY,
  EXERCISE_CATEGORY_KEY,
  EXERCISE_SORTS,
  EXERCISE_SORT_KEY,
  type ExerciseFilters,
  exerciseFiltersFromParams,
  exerciseFiltersQuery,
  type ExerciseSort,
  exerciseSectionId,
  LIBRARY_CATEGORIES,
  NO_EXERCISE_FILTERS,
  restText,
} from "@/lib/training/library";
import {
  type ExerciseCategory,
  MUSCLE_HEADS,
  type MuscleHead,
  muscleHeadKey,
} from "@/lib/training/muscles";

/** One exercise as the index lists it, its names already resolved. */
export type ExerciseRow = {
  id: string;
  href: string;
  name: string;
  /** The other language's name, so "squat" finds "Sentadilla" too. */
  altName: string;
  category: ExerciseCategory;
  primary: MuscleHead[];
  equipment: Equipment;
  rest: number;
};

type Facet = "category" | "muscle" | "equipment";

const matches = (row: ExerciseRow, f: ExerciseFilters, skip?: Facet) =>
  (skip === "category" || !f.category || row.category === f.category) &&
  (skip === "muscle" || !f.muscle || row.primary.includes(f.muscle)) &&
  (skip === "equipment" || !f.equipment || row.equipment === f.equipment);

const ORDER: Record<
  Exclude<ExerciseSort, "category">,
  (a: ExerciseRow, b: ExerciseRow) => number
> = {
  name: (a, b) => a.name.localeCompare(b.name),
  "rest-asc": (a, b) => a.rest - b.rest || a.name.localeCompare(b.name),
  "rest-desc": (a, b) => b.rest - a.rest || a.name.localeCompare(b.name),
};

/**
 * The exercise library in the library frame: body part, main muscle (as the
 * app's library filters) and kit in the filter column, each option with the
 * count it would leave; the search and the sort over the results, grouped by
 * body part or one list in the chosen order. The filters live in the URL
 * (`?q=`, `?category=`, `?muscle=`, `?equipment=`, `?sort=`) through the
 * History API, so a filtered list can be shared.
 *
 * Never reads the URL itself: rendered without `initial` it is the Suspense
 * fallback, the full list in the prerendered HTML that crawlers read.
 */
export const ExerciseBrowser = ({
  rows,
  initial,
}: {
  rows: ExerciseRow[];
  initial?: ExerciseFilters;
}) => {
  const t = useT();
  const pathname = usePathname();
  const [filters, setFilters] = useState<ExerciseFilters>(
    initial ?? NO_EXERCISE_FILTERS,
  );

  const haystacks = useMemo(
    () =>
      new Map(
        rows.map((row) => [
          row.id,
          searchHaystack(
            row.name,
            row.altName,
            ...row.primary.map((m) => t(muscleHeadKey(m))),
            t(EQUIPMENT_KEY[row.equipment]),
          ),
        ]),
      ),
    [rows, t],
  );

  const query = searchQuery(filters.q);
  const searched = rows.filter((row) =>
    haystackMatches(haystacks.get(row.id) ?? "", query),
  );
  const filtered = searched.filter((row) => matches(row, filters));
  const facet = (skip: Facet) =>
    searched.filter((row) => matches(row, filters, skip));
  const byCategory = facet("category");
  const byMuscle = facet("muscle");
  const byKit = facet("equipment");

  const kits = [...new Set(rows.map((row) => row.equipment))];
  const grouped = filters.sort === "category";
  const groups = grouped
    ? LIBRARY_CATEGORIES.map((category) => ({
        category,
        items: filtered.filter((row) => row.category === category),
      })).filter((group) => group.items.length > 0)
    : [];
  const sorted =
    filters.sort === "category" ? [] : [...filtered].sort(ORDER[filters.sort]);

  // The URL mirrors the filters through the History API, as the calculators
  // do: `router.replace` would fetch the page's RSC payload on every keystroke.
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const update = (next: Partial<ExerciseFilters>) => {
    const merged = { ...filters, ...next };
    setFilters(merged);
    if (urlTimer.current) clearTimeout(urlTimer.current);
    urlTimer.current = setTimeout(() => {
      window.history.replaceState(
        null,
        "",
        `${pathname}${exerciseFiltersQuery(merged)}`,
      );
    }, 300);
  };
  useEffect(
    () => () => {
      if (urlTimer.current) clearTimeout(urlTimer.current);
    },
    [],
  );

  const q = filters.q.trim();
  const chips: ActiveFilter[] = [
    ...(filters.category
      ? [
          {
            id: "category",
            label: t(EXERCISE_CATEGORY_KEY[filters.category]),
            onRemove: () => update({ category: "" }),
          },
        ]
      : []),
    ...(filters.muscle
      ? [
          {
            id: "muscle",
            label: t(muscleHeadKey(filters.muscle)),
            onRemove: () => update({ muscle: "" }),
          },
        ]
      : []),
    ...(filters.equipment
      ? [
          {
            id: "equipment",
            label: t(EQUIPMENT_KEY[filters.equipment]),
            onRemove: () => update({ equipment: "" }),
          },
        ]
      : []),
    ...(q
      ? [
          {
            id: "q",
            label: t("exercises.searchChip", { q }),
            onRemove: () => update({ q: "" }),
          },
        ]
      : []),
  ];
  const activeCount = [
    filters.category,
    filters.muscle,
    filters.equipment,
    q,
  ].filter(Boolean).length;
  const clear = () => update({ ...NO_EXERCISE_FILTERS, sort: filters.sort });

  const filterColumn = (
    <>
      <FilterGroup
        label={t("exercises.filterCategory")}
        active={filters.category ? 1 : 0}
      >
        {LIBRARY_CATEGORIES.map((c) => (
          <FilterOption
            key={c}
            label={t(EXERCISE_CATEGORY_KEY[c])}
            count={String(byCategory.filter((r) => r.category === c).length)}
            selected={filters.category === c}
            onSelect={() =>
              update({ category: filters.category === c ? "" : c })
            }
          />
        ))}
      </FilterGroup>
      <FilterGroup
        label={t("exercises.filterMuscle")}
        active={filters.muscle ? 1 : 0}
      >
        {MUSCLE_HEADS.map((m) => (
          <FilterOption
            key={m}
            label={t(muscleHeadKey(m))}
            count={String(byMuscle.filter((r) => r.primary.includes(m)).length)}
            selected={filters.muscle === m}
            onSelect={() => update({ muscle: filters.muscle === m ? "" : m })}
          />
        ))}
      </FilterGroup>
      <FilterGroup
        label={t("exercises.filterEquipment")}
        active={filters.equipment ? 1 : 0}
      >
        {kits.map((kit) => (
          <FilterOption
            key={kit}
            label={t(EQUIPMENT_KEY[kit])}
            count={String(byKit.filter((r) => r.equipment === kit).length)}
            selected={filters.equipment === kit}
            onSelect={() =>
              update({ equipment: filters.equipment === kit ? "" : kit })
            }
          />
        ))}
      </FilterGroup>
    </>
  );

  return (
    <LibraryShell
      label={t("library.filters")}
      filters={filterColumn}
      activeCount={activeCount}
      search={
        <LibrarySearch
          value={filters.q}
          onChange={(value) => update({ q: value })}
          placeholder={t("exercises.searchPlaceholder")}
          label={t("exercises.searchPlaceholder")}
        />
      }
      sort={
        <SortSelect
          value={filters.sort}
          options={EXERCISE_SORTS.map((value) => ({
            value,
            label: t(EXERCISE_SORT_KEY[value]),
          }))}
          onChange={(sort) => update({ sort })}
        />
      }
      summary={
        filtered.length === 1
          ? t("exercises.countOne")
          : t("exercises.count", { n: filtered.length })
      }
      chips={<FilterChips filters={chips} onClear={clear} />}
      sheetAction={t("library.showResults", { n: filtered.length })}
    >
      <p className="sr-only" aria-live="polite">
        {activeCount
          ? t("common.resultsCount", { count: filtered.length })
          : ""}
      </p>
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="text-base text-ink-400">{t("exercises.noResults")}</p>
          <Button variant="secondary" size="sm" onClick={clear}>
            {t("exercises.clearFilters")}
          </Button>
        </div>
      ) : grouped ? (
        <div className="space-y-8">
          {groups.map(({ category, items }) => (
            <section
              key={category}
              id={exerciseSectionId(category)}
              className="scroll-mt-24"
            >
              <h2 className="flex items-baseline gap-2 px-1 text-base font-semibold text-ink-50">
                {t(EXERCISE_CATEGORY_KEY[category])}
                <span className="font-mono text-xs font-normal text-ink-500">
                  {items.length}
                </span>
              </h2>
              <ExerciseList rows={items} t={t} />
            </section>
          ))}
        </div>
      ) : (
        <ExerciseList rows={sorted} t={t} showCategory />
      )}
    </LibraryShell>
  );
};

/** The exercises as rows: the name, its main muscles and kit, the rest. */
const ExerciseList = ({
  rows,
  t,
  showCategory = false,
}: {
  rows: ExerciseRow[];
  t: TFunction;
  showCategory?: boolean;
}) => (
  <ul className="mt-2.5 divide-y divide-ink-700 overflow-hidden rounded-card border border-ink-600 bg-ink-800">
    {rows.map((row) => (
      <li
        key={row.id}
        className="group relative flex items-center gap-4 px-4 py-2.5 transition-colors hover:bg-ink-750 has-[a:focus-visible]:bg-ink-750 sm:px-5"
      >
        <span className="min-w-0 flex-1">
          <Link
            href={row.href}
            className="block truncate text-base font-medium text-ink-50 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand/55 focus-visible:after:ring-inset sm:text-sm"
          >
            {row.name}
          </Link>
          <span className="mt-0.5 block truncate text-sm text-ink-300 sm:text-xs">
            {row.primary.map((m) => t(muscleHeadKey(m))).join(" · ")}
            <span aria-hidden className="px-1.5 text-ink-600">
              ·
            </span>
            <span className="text-ink-400">
              {t(EQUIPMENT_KEY[row.equipment])}
            </span>
            {showCategory && (
              <>
                <span aria-hidden className="px-1.5 text-ink-600">
                  ·
                </span>
                <span className="text-ink-500">
                  {t(EXERCISE_CATEGORY_KEY[row.category])}
                </span>
              </>
            )}
          </span>
        </span>
        <span
          className="shrink-0 rounded-md border border-ink-700 bg-ink-850 px-1.5 py-0.5 font-mono text-xs text-ink-300 tabular-nums"
          title={t("exercises.rest")}
        >
          <span className="sr-only">{t("exercises.rest")}: </span>
          {restText(row.rest)}
        </span>
        <ChevronRightIcon
          size={16}
          className="hidden shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-200 sm:block"
        />
      </li>
    ))}
  </ul>
);

/** Seeds the filters from the URL, so a shared filtered link lands filtered.
 * `useSearchParams` makes this half render in the browser only, which is why
 * it lives apart from the list. */
export const ExerciseBrowserFromUrl = ({ rows }: { rows: ExerciseRow[] }) => {
  const params = useSearchParams();
  return (
    <ExerciseBrowser
      rows={rows}
      initial={exerciseFiltersFromParams(
        params,
        rows.map((row) => row.equipment),
      )}
    />
  );
};
