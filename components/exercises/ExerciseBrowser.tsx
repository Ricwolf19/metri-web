"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { ChevronRightIcon, SearchIcon } from "@/components/icons";
import { StickyColumn } from "@/components/shared/StickyColumn";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SideNav } from "@/components/ui/SideNav";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { haystackMatches, searchHaystack, searchQuery } from "@/lib/search";
import type { Equipment } from "@/lib/training/catalog";
import {
  EQUIPMENT_KEY,
  EXERCISE_CATEGORY_KEY,
  exerciseSectionId,
  LIBRARY_CATEGORIES,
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

type Filters = {
  q: string;
  muscle: MuscleHead | "";
  equipment: Equipment | "";
};

/** The `Select` value for "no filter": Radix reserves the empty string. */
const ANY = "any";

const isMuscle = (value: string | null): value is MuscleHead =>
  (MUSCLE_HEADS as readonly string[]).includes(value ?? "");

/**
 * The exercise index: a search and two filters (the main muscle, as the app's
 * library filters, and the kit), then the exercises grouped by body part under
 * a category rail, as the docs index lists the guides. The filters live in the
 * URL (`?q=`, `?muscle=`, `?equipment=`), so a filtered list can be shared.
 *
 * Never reads the URL itself: rendered without `initial` it is the Suspense
 * fallback, the full list in the prerendered HTML that crawlers read.
 */
export const ExerciseBrowser = ({
  rows,
  initial,
}: {
  rows: ExerciseRow[];
  initial?: Filters;
}) => {
  const t = useT();
  const pathname = usePathname();
  const [filters, setFilters] = useState<Filters>(
    initial ?? { q: "", muscle: "", equipment: "" },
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
  const filtered = rows.filter(
    (row) =>
      (!filters.muscle || row.primary.includes(filters.muscle)) &&
      (!filters.equipment || row.equipment === filters.equipment) &&
      haystackMatches(haystacks.get(row.id) ?? "", query),
  );
  const groups = LIBRARY_CATEGORIES.map((category) => ({
    category,
    items: filtered.filter((row) => row.category === category),
  })).filter((group) => group.items.length > 0);

  const kits = [...new Set(rows.map((row) => row.equipment))];
  const filtering = Boolean(filters.q || filters.muscle || filters.equipment);

  // The URL mirrors the filters through the History API, as the calculators
  // do: `router.replace` would fetch the page's RSC payload on every keystroke.
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const update = (next: Partial<Filters>) => {
    const merged = { ...filters, ...next };
    setFilters(merged);
    const params = new URLSearchParams();
    if (merged.q) params.set("q", merged.q);
    if (merged.muscle) params.set("muscle", merged.muscle);
    if (merged.equipment) params.set("equipment", merged.equipment);
    const qs = params.toString();
    if (urlTimer.current) clearTimeout(urlTimer.current);
    urlTimer.current = setTimeout(() => {
      window.history.replaceState(
        null,
        "",
        qs ? `${pathname}?${qs}` : pathname,
      );
    }, 300);
  };
  useEffect(
    () => () => {
      if (urlTimer.current) clearTimeout(urlTimer.current);
    },
    [],
  );

  const railGroups = [
    {
      items: groups.map((g) => ({
        id: exerciseSectionId(g.category),
        href: `#${exerciseSectionId(g.category)}`,
        label: t(EXERCISE_CATEGORY_KEY[g.category]),
        tag: String(g.items.length),
      })),
    },
  ];

  return (
    <div>
      <div className="mx-auto max-w-xl">
        <div className="relative">
          <SearchIcon
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-400"
          />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={t("exercises.searchPlaceholder")}
            aria-label={t("exercises.searchPlaceholder")}
            className="h-12 w-full rounded-xl border border-ink-600 bg-ink-800 pr-4 pl-11 text-ink-50 placeholder:text-ink-400 focus:border-brand/60 focus:ring-2 focus:ring-brand/30 focus:outline-none"
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <FilterSelect
            label={t("exercises.filterMuscle")}
            value={filters.muscle}
            anyLabel={t("exercises.anyMuscle")}
            options={MUSCLE_HEADS.map((m) => ({
              value: m,
              labelKey: muscleHeadKey(m),
            }))}
            onChange={(value) =>
              update({ muscle: isMuscle(value) ? value : "" })
            }
          />
          <FilterSelect
            label={t("exercises.filterEquipment")}
            value={filters.equipment}
            anyLabel={t("exercises.anyEquipment")}
            options={kits.map((kit) => ({
              value: kit,
              labelKey: EQUIPMENT_KEY[kit],
            }))}
            onChange={(value) =>
              update({
                equipment: kits.find((kit) => kit === value) ?? "",
              })
            }
          />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {filtering ? t("common.resultsCount", { count: filtered.length }) : ""}
      </p>

      {groups.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <p className="text-ink-400">{t("exercises.noResults")}</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => update({ q: "", muscle: "", equipment: "" })}
          >
            {t("exercises.clearFilters")}
          </Button>
        </div>
      ) : (
        <div className="mt-10 gap-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
          <aside className="mb-6 lg:mb-0">
            <StickyColumn>
              <SideNav
                groups={railGroups}
                mode="anchor"
                ariaLabel={t("exercises.title")}
              />
            </StickyColumn>
          </aside>

          <div className="space-y-10">
            {groups.map(({ category, items }) => (
              <section
                key={category}
                id={exerciseSectionId(category)}
                className="scroll-mt-24"
              >
                <div className="flex items-center gap-2.5 px-1">
                  <h2 className="text-sm font-semibold tracking-wide text-ink-200 uppercase">
                    {t(EXERCISE_CATEGORY_KEY[category])}
                  </h2>
                  <span className="font-mono text-xs text-ink-500">
                    {items.length}
                  </span>
                </div>
                <ul className="mt-3 divide-y divide-ink-700 overflow-hidden rounded-card border border-ink-600 bg-ink-800">
                  {items.map((row) => (
                    <li key={row.id} className="relative">
                      <div className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-ink-750 has-[a:focus-visible]:bg-ink-750 sm:px-5">
                        <span className="min-w-0 flex-1">
                          <Link
                            href={row.href}
                            className="text-base font-semibold text-ink-50 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand/55 focus-visible:after:ring-inset sm:text-sm"
                          >
                            {row.name}
                          </Link>
                          <span className="mt-0.5 block truncate text-sm text-ink-300">
                            {row.primary
                              .map((m) => t(muscleHeadKey(m)))
                              .join(" · ")}
                            <span aria-hidden className="px-1.5 text-ink-600">
                              ·
                            </span>
                            <span className="text-ink-400">
                              {t(EQUIPMENT_KEY[row.equipment])}
                            </span>
                          </span>
                        </span>
                        <span
                          className="shrink-0 font-mono text-xs text-ink-400"
                          title={t("exercises.rest")}
                        >
                          <span className="sr-only">
                            {t("exercises.rest")}:{" "}
                          </span>
                          {restText(row.rest)}
                        </span>
                        <ChevronRightIcon
                          size={16}
                          className="hidden shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-200 sm:block"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const FilterSelect = ({
  label,
  value,
  anyLabel,
  options,
  onChange,
}: {
  label: string;
  value: string;
  anyLabel: string;
  options: { value: string; labelKey: TranslationKey }[];
  onChange: (value: string) => void;
}) => {
  const t = useT();
  return (
    <Select value={value || ANY} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ANY}>{anyLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {t(o.labelKey)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

/** Seeds the filters from the URL, so a shared filtered link lands filtered.
 * `useSearchParams` makes this half render in the browser only, which is why
 * it lives apart from the list. */
export const ExerciseBrowserFromUrl = ({ rows }: { rows: ExerciseRow[] }) => {
  const params = useSearchParams();
  const muscle = params.get("muscle");
  const equipment = params.get("equipment");
  return (
    <ExerciseBrowser
      rows={rows}
      initial={{
        q: params.get("q") ?? "",
        muscle: isMuscle(muscle) ? muscle : "",
        equipment:
          rows.find((row) => row.equipment === equipment)?.equipment ?? "",
      }}
    />
  );
};
