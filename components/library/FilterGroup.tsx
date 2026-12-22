"use client";

import Link from "next/link";

import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { Disclosure } from "@/components/ui/disclosure";
import { cn } from "@/lib/utils";

/**
 * One group of a library's filters: a labelled fold (open to start) with its
 * options under it. The summary says how many of its options are on, so a
 * folded group still shows it is filtering.
 */
export const FilterGroup = ({
  label,
  active = 0,
  children,
  defaultOpen = true,
}: {
  label: string;
  /** How many of the group's options are on. */
  active?: number;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => (
  <Disclosure
    open={defaultOpen}
    // One column no wider than the filter column: a long label truncates.
    className="group grid-cols-[minmax(0,1fr)] border-b border-ink-700 py-3 last:border-b-0"
  >
    <summary className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 select-none hover:bg-ink-850 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none">
      <span className="text-sm font-semibold text-ink-100">{label}</span>
      {active > 0 && (
        <span className="rounded-full bg-brand/15 px-1.5 font-mono text-[11px] leading-5 text-brand">
          {active}
        </span>
      )}
      <ChevronDownIcon
        size={16}
        className="ml-auto shrink-0 text-ink-400 transition-transform duration-200 group-disclosure-open:rotate-180"
      />
    </summary>
    <ul className="mt-1.5 space-y-0.5">{children}</ul>
  </Disclosure>
);

/**
 * A filter's option: a radio dot (one of the group) or a check (a toggle),
 * its label, and how many results it leads to. A link when choosing it is
 * another page (a food category), a button otherwise. An option with nothing
 * behind it stays listed, dimmed, so the list never reshuffles.
 */
export const FilterOption = ({
  label,
  count,
  selected,
  kind = "radio",
  href,
  onSelect,
}: {
  label: string;
  count?: string;
  selected: boolean;
  kind?: "radio" | "check";
  href?: string;
  onSelect?: () => void;
}) => {
  const empty = count === "0" && !selected;
  const className = cn(
    "group/option flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2 text-left text-base transition-colors focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none lg:min-h-9 lg:text-sm",
    selected
      ? "bg-brand/10 text-ink-50"
      : "text-ink-300 hover:bg-ink-850 hover:text-ink-50",
    empty && "text-ink-500",
  );
  const body = (
    <>
      <span
        aria-hidden
        className={cn(
          "flex size-4 shrink-0 items-center justify-center border transition-colors",
          kind === "radio" ? "rounded-full" : "rounded",
          selected
            ? "border-brand bg-brand text-brand-contrast"
            : "border-ink-500 group-hover/option:border-ink-300",
        )}
      >
        {selected &&
          (kind === "radio" ? (
            <span className="size-1.5 rounded-full bg-brand-contrast" />
          ) : (
            <CheckIcon size={12} strokeWidth={2.5} />
          ))}
      </span>
      <span className="min-w-0 flex-1 truncate" title={label}>
        {label}
      </span>
      {count !== undefined && (
        <span
          className={cn(
            "shrink-0 font-mono text-xs tabular-nums",
            selected ? "text-brand" : "text-ink-500",
          )}
        >
          {count}
        </span>
      )}
    </>
  );
  return (
    <li>
      {href ? (
        <Link
          href={href}
          aria-current={selected ? "page" : undefined}
          className={className}
          scroll={false}
        >
          {body}
        </Link>
      ) : (
        <button
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className={className}
        >
          {body}
        </button>
      )}
    </li>
  );
};
