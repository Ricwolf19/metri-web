"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FoodList, type FoodRow } from "@/components/foods/FoodList";
import { OffCredit } from "@/components/foods/OffCredit";
import { OnlineFoods } from "@/components/foods/OnlineFoods";
import {
  type ActiveFilter,
  FilterChips,
} from "@/components/library/FilterChips";
import { FilterGroup, FilterOption } from "@/components/library/FilterGroup";
import { LibrarySearch } from "@/components/library/LibrarySearch";
import { LibraryShell } from "@/components/library/LibraryShell";
import { Pagination } from "@/components/library/Pagination";
import { SortSelect } from "@/components/library/SortSelect";
import { LibraryResultsSkeleton } from "@/components/skeletons/LibrarySkeleton";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/foods/amount-text";
import {
  browseFromParams,
  browseQuery,
  DEFAULT_BROWSE,
  FOOD_SORT_KEY,
  FOOD_SORTS,
  FOOD_SOURCE_KEY,
  FOOD_SOURCES,
  type FoodBrowse,
  type FoodSort,
  type FoodSource,
  isDefaultBrowse,
  SORT_COLUMN,
} from "@/lib/foods/browse";
import type { CatalogBrowse, PackagedHit } from "@/lib/foods/catalog-search";
import {
  CATEGORY_PAGE_SIZE,
  categoryPath,
  FOOD_CATEGORIES,
  FOOD_CATEGORY_KEY,
  foodPath,
  packagedPath,
} from "@/lib/foods/library";
import type { FoodCategory } from "@/lib/foods/types";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

/** How long typing pauses before the catalogue is asked. */
const DEBOUNCE_MS = 200;

/** Each category's size, whole and in staples: the filter's counts before
 * any query has been answered. */
export type CategoryCounts = Record<
  FoodCategory,
  { all: number; staples: number }
>;

type Answer = { key: string; result: CatalogBrowse | "failed" };

/**
 * The food library's frame, on the index and on every category page: the
 * categories (links to their pages, the browse carried along) and "staples
 * only" in the filter column, the search and the sort over the results.
 *
 * In the default state (no query, the shelf's order, every food) the results
 * are `children`, the page's own server-rendered list with its pager of real
 * links. Anything else asks `GET /api/foods/catalog` for one page of the
 * browse (cached per query at the CDN) and pages it with buttons, since no
 * crawler sees it. The state mirrors into the URL (`?q=`, `?sort=`,
 * `?staples=1`) through the History API.
 *
 * Never reads the URL itself: rendered without `initial` it is the Suspense
 * fallback, the page's real list in the prerendered HTML.
 */
export const FoodBrowser = ({
  category,
  counts,
  packagedCount = 0,
  initial,
  children,
}: {
  /** The category page's shelf; null on the index. */
  category: FoodCategory | null;
  counts: CategoryCounts;
  /** How many packaged products the extract lists: the index's Source
   * filter. A category page is a USDA shelf and has none. */
  packagedCount?: number;
  initial?: FoodBrowse;
  children: React.ReactNode;
}) => {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const [state, setState] = useState<FoodBrowse>(initial ?? DEFAULT_BROWSE);
  const [page, setPage] = useState(1);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const browsing = !isDefaultBrowse(state);
  const q = state.q.trim();
  const params = new URLSearchParams({ locale, page: String(page) });
  if (q) params.set("q", q);
  if (category) params.set("category", category);
  if (state.sort !== "default") params.set("sort", state.sort);
  if (state.staples) params.set("staples", "1");
  if (state.source !== "all") params.set("source", state.source);
  const key = params.toString();

  // Each answer is filed under the request it answers, so a stale one never
  // shows as the current, and nothing is set before the fetch comes back.
  useEffect(() => {
    if (!browsing) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/foods/catalog?${key}`, { signal: controller.signal })
        .then(async (res) => {
          if (!res.ok) throw new Error(String(res.status));
          return (await res.json()) as CatalogBrowse;
        })
        .then((result) => setAnswer({ key, result }))
        .catch(() => {
          if (!controller.signal.aborted) setAnswer({ key, result: "failed" });
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [browsing, key]);

  useEffect(
    () => () => {
      if (urlTimer.current) clearTimeout(urlTimer.current);
    },
    [],
  );

  const update = (next: Partial<FoodBrowse>) => {
    const merged = { ...state, ...next };
    setState(merged);
    setPage(1);
    if (urlTimer.current) clearTimeout(urlTimer.current);
    // `router.replace` would fetch the page's RSC payload on every keystroke.
    urlTimer.current = setTimeout(() => {
      window.history.replaceState(
        null,
        "",
        `${pathname}${browseQuery(merged)}`,
      );
    }, 300);
  };

  const goTo = (n: number) => {
    setPage(n);
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const current = answer?.key === key ? answer.result : null;
  const failed = current === "failed";
  // While the next answer loads, the last one stays (no flash of grey).
  const last = answer && answer.result !== "failed" ? answer.result : null;
  const shown: CatalogBrowse | null =
    current && current !== "failed" ? current : last;

  const qs = browseQuery({ ...state, q });
  // A shelf is the USDA catalogue's: its links leave the source behind.
  const shelfQs = browseQuery({ ...state, q, source: "all" });
  const packagedOnly = state.source === "packaged";
  const indexPath = routePath("foods", locale);
  const count = (c: FoodCategory) =>
    browsing && shown
      ? shown.counts[c]
      : state.staples
        ? counts[c].staples
        : counts[c].all;
  const allCount = FOOD_CATEGORIES.reduce((n, c) => n + count(c), 0);
  const sourceCount: Record<FoodSource, number> = (() => {
    const usda = browsing && shown ? shown.sources.usda : allCount;
    const packaged =
      browsing && shown
        ? shown.sources.packaged
        : state.staples
          ? 0
          : packagedCount;
    return { all: usda + packaged, usda, packaged };
  })();
  const scopeCount = category ? count(category) : allCount;
  const n = (v: number) => formatNumber(v, locale, 0);

  const filters = (
    <>
      <FilterGroup label={t("foods.filterCategory")} active={category ? 1 : 0}>
        <FilterOption
          label={t("foods.allFoods")}
          count={n(allCount)}
          selected={!category}
          href={`${indexPath}${qs}`}
        />
        {FOOD_CATEGORIES.map((c) => (
          <FilterOption
            key={c}
            label={t(FOOD_CATEGORY_KEY[c])}
            count={n(count(c))}
            selected={c === category}
            href={`${categoryPath(c, locale)}${shelfQs}`}
          />
        ))}
      </FilterGroup>
      {!category && (
        <FilterGroup
          label={t("foods.filterSource")}
          active={state.source === "all" ? 0 : 1}
        >
          {FOOD_SOURCES.map((source) => (
            <FilterOption
              key={source}
              label={t(FOOD_SOURCE_KEY[source])}
              count={n(sourceCount[source])}
              selected={state.source === source}
              onSelect={() =>
                update({
                  source,
                  // Packaged products are no staples.
                  staples: source === "packaged" ? false : state.staples,
                })
              }
            />
          ))}
        </FilterGroup>
      )}
      <FilterGroup label={t("foods.filterShow")} active={state.staples ? 1 : 0}>
        <FilterOption
          kind="check"
          label={t("foods.staplesOnly")}
          count={n(
            category
              ? counts[category].staples
              : FOOD_CATEGORIES.reduce((s, c) => s + counts[c].staples, 0),
          )}
          selected={state.staples}
          onSelect={() =>
            update({
              staples: !state.staples,
              source: !state.staples && packagedOnly ? "all" : state.source,
            })
          }
        />
      </FilterGroup>
    </>
  );

  const chips: ActiveFilter[] = [
    ...(category
      ? [
          {
            id: "category",
            label: t(FOOD_CATEGORY_KEY[category]),
            href: `${indexPath}${qs}`,
          },
        ]
      : []),
    ...(q
      ? [
          {
            id: "q",
            label: t("foods.searchChip", { q }),
            onRemove: () => update({ q: "" }),
          },
        ]
      : []),
    ...(state.source !== "all"
      ? [
          {
            id: "source",
            label: t(FOOD_SOURCE_KEY[state.source]),
            onRemove: () => update({ source: "all" }),
          },
        ]
      : []),
    ...(state.staples
      ? [
          {
            id: "staples",
            label: t("foods.staplesOnly"),
            onRemove: () => update({ staples: false }),
          },
        ]
      : []),
  ];

  const sortOptions = FOOD_SORTS.map((value: FoodSort) => ({
    value,
    label:
      value === "default" && q
        ? t("foods.sort.relevance")
        : t(FOOD_SORT_KEY[value]),
  }));

  const summary =
    browsing && shown
      ? shown.total
        ? t("library.range", {
            from: n((shown.page - 1) * CATEGORY_PAGE_SIZE + 1),
            to: n(Math.min(shown.page * CATEGORY_PAGE_SIZE, shown.total)),
            total: n(shown.total),
          })
        : t("common.resultsCount", { count: 0 })
      : category
        ? scopeCount === 1
          ? t("foods.countOne")
          : t("foods.count", { n: n(scopeCount) })
        : t("foods.indexSummary", {
            staples: n(
              FOOD_CATEGORIES.reduce((s, c) => s + counts[c].staples, 0),
            ),
            n: n(allCount),
          });

  const total = browsing ? (shown?.total ?? 0) : scopeCount;
  const categoryNames = category
    ? null
    : (c: FoodCategory) => t(FOOD_CATEGORY_KEY[c]);

  const packagedRows = (hits: PackagedHit[]): FoodRow[] =>
    hits.map((f) => ({
      id: `off:${f.code}`,
      href: packagedPath(f.code, locale),
      name: f.name,
      kcal: f.kcal,
      proteinG: f.proteinG,
      carbsG: f.carbsG,
      fatG: f.fatG,
      tag:
        [f.brand, f.perMl ? t("foods.per100ml") : null]
          .filter(Boolean)
          .join(" · ") || undefined,
    }));

  // With a query, the products it finds sit under the catalogue's list, a
  // group of their own with their credit.
  const packagedGroup =
    browsing && shown && !packagedOnly && shown.packaged.length > 0 ? (
      <section aria-labelledby="packaged-foods" className="mt-10 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id="packaged-foods"
            className="text-sm font-semibold tracking-wide text-ink-200 uppercase"
          >
            {t("foods.packaged.title")}
          </h2>
          <OffCredit t={t} />
        </div>
        <div className="mt-3" aria-busy={current == null}>
          <FoodList rows={packagedRows(shown.packaged)} t={t} locale={locale} />
        </div>
        {shown.packagedTotal > shown.packaged.length && (
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => {
              update({ source: "packaged", staples: false });
              top.current?.scrollIntoView({
                block: "start",
                behavior: "smooth",
              });
            }}
          >
            {t("foods.packaged.seeAll", { n: n(shown.packagedTotal) })}
          </Button>
        )}
      </section>
    ) : null;

  const results = !browsing ? (
    children
  ) : failed ? (
    <p className="py-10 text-center text-base text-ink-400">
      {t("foods.searchFailed")}
    </p>
  ) : shown ? (
    shown.foods.length || (packagedOnly && shown.packaged.length) ? (
      <div aria-busy={current == null}>
        {packagedOnly && (
          <div className="mb-3 flex justify-end">
            <OffCredit t={t} />
          </div>
        )}
        <FoodList
          rows={
            packagedOnly
              ? packagedRows(shown.packaged)
              : shown.foods.map((f) => ({
                  ...f,
                  href: foodPath(f.id, locale),
                  tag: categoryNames?.(f.category),
                }))
          }
          t={t}
          locale={locale}
          highlight={SORT_COLUMN[state.sort]}
        />
        <Pagination
          page={shown.page}
          total={shown.pages}
          t={t}
          onPage={goTo}
          className="mt-6"
        />
      </div>
    ) : (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <p className="text-base text-ink-400">
          {q
            ? t(packagedOnly ? "foods.packaged.none" : "foods.noResults", { q })
            : t("common.resultsCount", { count: 0 })}
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => update({ q: "", staples: false, source: "all" })}
        >
          {t("exercises.clearFilters")}
        </Button>
      </div>
    )
  ) : (
    <LibraryResultsSkeleton />
  );

  return (
    <div ref={top} className="scroll-mt-24">
      <LibraryShell
        label={t("library.filters")}
        filters={filters}
        activeCount={chips.length}
        search={
          <LibrarySearch
            value={state.q}
            onChange={(value) => update({ q: value })}
            placeholder={t("foods.searchPlaceholder")}
            label={t("foods.searchLabel")}
          />
        }
        sort={
          <SortSelect
            value={state.sort}
            options={sortOptions}
            onChange={(sort) => update({ sort })}
          />
        }
        summary={summary}
        chips={
          <FilterChips
            filters={chips}
            clearHref={category ? indexPath : undefined}
            onClear={category ? undefined : () => update(DEFAULT_BROWSE)}
          />
        }
        sheetAction={t("library.showResults", { n: n(total) })}
      >
        <p className="sr-only" aria-live="polite">
          {browsing && current && current !== "failed"
            ? t("common.resultsCount", { count: current.total })
            : ""}
        </p>
        {results}
        {packagedGroup}
        {!category && q && !packagedOnly && <OnlineFoods query={q} />}
      </LibraryShell>
    </div>
  );
};

/** Seeds the browse from the URL, so a shared link lands as it was left.
 * `useSearchParams` makes this half render in the browser only. */
export const FoodBrowserFromUrl = (
  props: Omit<React.ComponentProps<typeof FoodBrowser>, "initial">,
) => {
  const params = useSearchParams();
  const initial = browseFromParams(params);
  // A shelf is the USDA catalogue's: a source in its URL means nothing there.
  return (
    <FoodBrowser
      {...props}
      initial={props.category ? { ...initial, source: "all" } : initial}
    />
  );
};
