import Link from "next/link";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import type { TFunction } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

import { pageSlots } from "./pages";

const cell =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border px-2.5 font-mono text-sm transition-colors focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none";
const idle =
  "border-ink-600 bg-ink-850 text-ink-200 hover:border-ink-500 hover:text-ink-50";
const current = "border-brand/50 bg-brand/10 text-ink-50";
const off = "pointer-events-none border-ink-700 text-ink-600";

/**
 * A library's pager: previous and next, and the numbered pages (the ends, the
 * pages around the current one, gaps between) from `sm` up; a phone gets
 * "3 / 47" between the arrows. With `hrefFor` every page is a real link, so
 * crawlers reach each one from HTML; with `onPage` (a browse fetched on the
 * client, which no crawler sees) they are buttons. No hooks: a Server
 * Component renders it too.
 */
export const Pagination = ({
  page,
  total,
  t,
  hrefFor,
  onPage,
  className,
}: {
  page: number;
  total: number;
  t: TFunction;
  hrefFor?: (n: number) => string;
  onPage?: (n: number) => void;
  className?: string;
}) => {
  if (total < 2) return null;

  const to = (
    n: number,
    content: React.ReactNode,
    extra: {
      className?: string;
      label?: string;
      rel?: string;
      current?: boolean;
    } = {},
  ) => {
    const cls = cn(cell, extra.current ? current : idle, extra.className);
    const common = {
      className: cls,
      "aria-label": extra.label,
      "aria-current": extra.current ? ("page" as const) : undefined,
    };
    return hrefFor ? (
      <Link href={hrefFor(n)} rel={extra.rel} {...common}>
        {content}
      </Link>
    ) : (
      <button type="button" onClick={() => onPage?.(n)} {...common}>
        {content}
      </button>
    );
  };

  const arrow = (dir: "prev" | "next") => {
    const n = dir === "prev" ? page - 1 : page + 1;
    const label = t(dir === "prev" ? "foods.pagePrev" : "foods.pageNext");
    const icon =
      dir === "prev" ? (
        <ChevronLeftIcon size={15} className="shrink-0" />
      ) : (
        <ChevronRightIcon size={15} className="shrink-0" />
      );
    if (n < 1 || n > total)
      return (
        <span aria-hidden className={cn(cell, off)}>
          {icon}
        </span>
      );
    return to(n, icon, { label, rel: dir });
  };

  return (
    <nav
      aria-label={t("foods.pagination")}
      className={cn("flex items-center justify-center gap-1.5", className)}
    >
      {arrow("prev")}
      <span className="px-3 font-mono text-sm text-ink-300 tabular-nums sm:hidden">
        {page} / {total}
      </span>
      <ol className="hidden items-center gap-1.5 sm:flex">
        {pageSlots(page, total).map((slot, i) =>
          slot === "gap" ? (
            <li
              key={`gap-${i}`}
              aria-hidden
              className="w-6 text-center font-mono text-sm text-ink-500"
            >
              …
            </li>
          ) : (
            <li key={slot}>
              {to(slot, slot, {
                current: slot === page,
                label: t("library.page", { n: slot }),
              })}
            </li>
          ),
        )}
      </ol>
      {arrow("next")}
    </nav>
  );
};
