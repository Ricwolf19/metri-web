"use client";

import * as ToggleGroup from "@radix-ui/react-toggle-group";
import { useEffect, useRef, type CSSProperties } from "react";

import { ScrollHint } from "@/components/ui/ScrollHint";
import { usePrefersReducedMotion } from "@/lib/motion-prefs";
import { cn } from "@/lib/utils";

export type SegmentedOption<T extends string> = {
  value: T;
  label: React.ReactNode;
};

/**
 * Single-choice segmented control (Radix ToggleGroup) with a sliding active
 * pill. The pill is pure CSS: the group exposes the active index and the
 * option count as custom properties, and the pill translates by its own width
 * — no measuring, no animation runtime. The pill is light with dark text, as
 * in the app: a dark-grey pill on the dark track was 1.14:1, so the selection
 * hung on a text-colour change alone.
 *
 * Labels never wrap. When the options fit they share the width equally; when
 * they don't (five tabs on a phone), every option takes the widest label's
 * width, the row scrolls sideways under `ScrollHint`'s edge fades, and the
 * chosen option is scrolled clear of the fade. Equal columns either way, so
 * the pill's math holds. `className` lays out the whole control (width,
 * margins).
 */
export const Segmented = <T extends string>({
  value,
  onValueChange,
  options,
  size = "md",
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ToggleGroup.Root>,
  "type" | "value" | "defaultValue" | "onValueChange" | "dir"
> & {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly SegmentedOption<T>[];
  size?: "sm" | "md";
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const reduceMotion = usePrefersReducedMotion();
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const style = {
    gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
    "--seg-i": index,
    "--seg-n": options.length,
  } as CSSProperties;

  // Keep the chosen option in view, clear of the fades. Only the row itself
  // scrolls (`scrollIntoView` could move the page too): instantly on mount,
  // smoothly after unless the reader asks for reduced motion.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const item = scroller?.querySelector<HTMLElement>('[data-state="on"]');
    const first = !placed.current;
    placed.current = true;
    if (!scroller || !item) return;
    if (scroller.scrollWidth <= scroller.clientWidth) return;
    // Room for the fade beside the option, read from its one owner
    // (`--scroll-fade-size` in globals.css, computed in px).
    const room =
      parseFloat(
        getComputedStyle(scroller).getPropertyValue("--scroll-fade-size"),
      ) || 0;
    // `offsetLeft` is measured from the `relative` track, which starts at the
    // scroller's edge.
    const start = item.offsetLeft - room;
    const end = item.offsetLeft + item.offsetWidth + room;
    const { scrollLeft, clientWidth } = scroller;
    let left: number;
    if (start < scrollLeft) left = start;
    else if (end > scrollLeft + clientWidth) left = end - clientWidth;
    else return;
    scroller.scrollTo({
      left: Math.max(0, left),
      behavior: first || reduceMotion ? "instant" : "smooth",
    });
  }, [index, reduceMotion]);

  // A one-column grid root has no min-content width, so a long row never
  // widens the flex item or `auto` grid track it sits in: it scrolls instead.
  return (
    <ScrollHint className={cn("grid max-w-full grid-cols-1", className)}>
      <div
        ref={scrollerRef}
        className="scrollbar-none overflow-x-auto overscroll-x-contain rounded-field"
      >
        <ToggleGroup.Root
          type="single"
          value={value}
          onValueChange={(next) => {
            // Radix emits "" when the active item is clicked again; a
            // segmented control always has exactly one selection.
            if (next) onValueChange(next as T);
          }}
          className="relative isolate grid w-max min-w-full rounded-field border border-ink-600 bg-ink-900 p-1"
          style={style}
          {...props}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-1 left-1 -z-10 rounded-[calc(var(--radius-field)-0.25rem)] bg-ink-50 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: "calc((100% - 0.5rem) / var(--seg-n))",
              transform: "translateX(calc(var(--seg-i) * 100%))",
            }}
          />
          {options.map((o) => (
            <ToggleGroup.Item
              key={o.value}
              value={o.value}
              className={cn(
                "relative z-10 flex min-w-0 items-center justify-center rounded-[calc(var(--radius-field)-0.25rem)] text-center leading-tight font-medium whitespace-nowrap text-ink-400 transition-colors",
                "hover:text-ink-100 data-[state=on]:text-ink-950 data-[state=on]:hover:text-ink-950",
                "focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
                size === "sm"
                  ? "min-h-8 px-2 py-1 text-xs"
                  : "min-h-10 px-3 py-1.5 text-sm",
              )}
            >
              <span>{o.label}</span>
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>
    </ScrollHint>
  );
};
