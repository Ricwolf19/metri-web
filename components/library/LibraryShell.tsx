"use client";

import { useId, useState, useSyncExternalStore } from "react";

import {
  FilterIcon,
  SidebarCollapseIcon,
  SidebarExpandIcon,
} from "@/components/icons";
import { StickyColumn } from "@/components/shared/StickyColumn";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Whether the desktop filter column is folded away, for the session. */
const STORE_KEY = "metri.library.filtersHidden";
const EVENT = "metri:library-filters";

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};
const readHidden = () => {
  try {
    return window.sessionStorage.getItem(STORE_KEY) === "1";
  } catch {
    return false;
  }
};
const writeHidden = (hidden: boolean) => {
  try {
    if (hidden) window.sessionStorage.setItem(STORE_KEY, "1");
    else window.sessionStorage.removeItem(STORE_KEY);
  } catch {
    // Private modes may refuse storage: the toggle still works this page.
  }
  window.dispatchEvent(new Event(EVENT));
};

/**
 * The libraries' frame (foods, exercises): the filters in a column on the
 * left from `lg` up, which a toggle folds away for the session so the results
 * take the width; below `lg` the same filters open in a sheet from a
 * "Filters (n)" button. Over the results: the search, the sort, then the
 * count and the active filters as chips. The server renders it open (the
 * session is the browser's), so the HTML always carries the filters.
 */
export const LibraryShell = ({
  label,
  filters,
  activeCount,
  search,
  sort,
  summary,
  chips,
  sheetAction,
  children,
}: {
  /** Names the filter column (and the sheet) for screen readers. */
  label: string;
  filters: React.ReactNode;
  activeCount: number;
  search: React.ReactNode;
  sort: React.ReactNode;
  /** The result count, in mono. */
  summary: React.ReactNode;
  chips?: React.ReactNode;
  /** The sheet's closing button's words ("Show 312 results"). */
  sheetAction: string;
  children: React.ReactNode;
}) => {
  const t = useT();
  const hidden = useSyncExternalStore(subscribe, readHidden, () => false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const columnId = useId();

  return (
    <div
      className={cn(
        "motion-reduce:transition-none lg:grid lg:transition-[grid-template-columns,column-gap] lg:duration-200 lg:ease-out",
        hidden
          ? "lg:grid-cols-[0rem_minmax(0,1fr)] lg:gap-x-0"
          : "lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-x-8",
      )}
    >
      <aside
        id={columnId}
        aria-label={label}
        inert={hidden}
        className={cn(
          "hidden lg:block lg:min-w-0 lg:overflow-x-clip lg:[overflow-clip-margin:6px]",
          "transition-opacity duration-200 motion-reduce:transition-none",
          hidden && "opacity-0",
        )}
      >
        {/* The scroller itself holds the column's width (so the folding
            column clips it instead of reflowing it), and its rows fill what
            is left beside its own scrollbar: a fixed-width child there
            overflowed sideways by the scrollbar's width. */}
        <StickyColumn className="lg:w-60 lg:[scrollbar-gutter:stable] lg:overflow-x-hidden">
          <FilterHead count={activeCount} title={t("library.filters")} />
          {filters}
        </StickyColumn>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="min-w-0 sm:flex-1">{search}</div>
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="h-11 lg:hidden"
              onClick={() => setSheetOpen(true)}
              aria-haspopup="dialog"
            >
              <FilterIcon size={16} />
              {t("library.filters")}
              {activeCount > 0 && <CountBadge n={activeCount} />}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="hidden h-11 lg:inline-flex"
              onClick={() => writeHidden(!hidden)}
              aria-expanded={!hidden}
              aria-controls={columnId}
            >
              {hidden ? (
                <SidebarExpandIcon size={16} />
              ) : (
                <SidebarCollapseIcon size={16} />
              )}
              {hidden ? t("library.showFilters") : t("library.hideFilters")}
              {hidden && activeCount > 0 && <CountBadge n={activeCount} />}
            </Button>
            <div className="min-w-0 flex-1 sm:w-52 sm:flex-none">{sort}</div>
          </div>
        </div>

        <div className="mt-3 flex min-h-8 items-center gap-3">
          <p className="shrink-0 font-mono text-xs text-ink-400 tabular-nums">
            {summary}
          </p>
          {chips}
        </div>

        <div className="mt-3">{children}</div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="left"
          aria-describedby={undefined}
          className="w-[88vw] max-w-sm gap-0 p-0"
          onClick={(e) => {
            // Choosing a category is a link to its page: close on the way.
            if (e.target instanceof Element && e.target.closest("a[href]"))
              setSheetOpen(false);
          }}
        >
          <div className="border-b border-ink-700 px-5 pt-5 pb-3">
            <SheetTitle className="flex items-center gap-2 text-lg font-semibold text-ink-50">
              <FilterIcon size={18} className="text-ink-400" />
              {t("library.filters")}
              {activeCount > 0 && <CountBadge n={activeCount} />}
            </SheetTitle>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-1">
            {filters}
          </div>
          <div className="border-t border-ink-700 p-4">
            <SheetClose asChild>
              <Button variant="brand" className="w-full">
                {sheetAction}
              </Button>
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

const CountBadge = ({ n }: { n: number }) => (
  <span className="rounded-full bg-brand px-1.5 font-mono text-[11px] leading-5 text-brand-contrast">
    {n}
  </span>
);

const FilterHead = ({ title, count }: { title: string; count: number }) => (
  <div className="flex items-center gap-2 px-2 pb-1">
    <FilterIcon size={16} className="text-ink-400" />
    <h2 className="font-mono text-xs tracking-wider text-ink-400 uppercase">
      {title}
    </h2>
    {count > 0 && <CountBadge n={count} />}
  </div>
);
