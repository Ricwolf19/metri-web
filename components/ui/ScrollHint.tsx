"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/** Pixels from an edge that still count as resting at it. */
const TOLERANCE = 2;

/**
 * Edge fades for a scroller, as in the app: whichever end still has content
 * dissolves, so a row of tabs running past a phone's edge (or a list taller
 * than its box) does not read as finished, and no arrow eats the space. Wrap
 * the scroller (it must be the single child). The fade is a CSS mask on the
 * scroller (`.scroll-fade` in globals.css), so it works on any background. It
 * is on only while there is more to see (a row that fits, or one past the
 * breakpoint where it stops scrolling, keeps its focus rings and overflow) and
 * lifts while keyboard focus is inside, so a focused item is never dimmed.
 * The edges are attributes written straight onto this root, so scrolling
 * never re-renders. A scroller holding anything absolutely positioned (an
 * `sr-only` label) must be `relative` itself, or that piece escapes its clip
 * and widens the page. Inside a flex item or an `auto` grid track, give this
 * root `grid grid-cols-1`, or the row's own width widens the page.
 */
export const ScrollHint = ({
  children,
  className,
  axis = "x",
}: {
  children: React.ReactNode;
  className?: string;
  /** The direction the scroller scrolls in. */
  axis?: "x" | "y";
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const scroller = root?.firstElementChild;
    if (!root || !(scroller instanceof HTMLElement)) return;
    // Live, so a breakpoint where the box stops scrolling
    // (`lg:overflow-visible`) turns its fades off.
    const style = getComputedStyle(scroller);
    const y = axis === "y";

    const measure = () => {
      const overflow = y ? style.overflowY : style.overflowX;
      const scrolls = overflow !== "visible" && overflow !== "clip";
      const pos = y ? scroller.scrollTop : scroller.scrollLeft;
      const size = y ? scroller.scrollHeight : scroller.scrollWidth;
      const client = y ? scroller.clientHeight : scroller.clientWidth;
      root.toggleAttribute("data-fade-start", scrolls && pos > TOLERANCE);
      root.toggleAttribute(
        "data-fade-end",
        scrolls && pos + client < size - TOLERANCE,
      );
    };

    const ro = new ResizeObserver(measure);
    ro.observe(scroller);
    for (const child of scroller.children) ro.observe(child);
    // Content swapped in later (a filtered list) changes the scroll size
    // without resizing the scroller, so its new children are watched too.
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (node instanceof Element) ro.unobserve(node);
        }
        for (const node of record.addedNodes) {
          if (node instanceof Element) ro.observe(node);
        }
      }
      measure();
    });
    mo.observe(scroller, { childList: true });
    scroller.addEventListener("scroll", measure, { passive: true });
    measure();

    return () => {
      scroller.removeEventListener("scroll", measure);
      mo.disconnect();
      ro.disconnect();
      root.removeAttribute("data-fade-start");
      root.removeAttribute("data-fade-end");
    };
  }, [axis]);

  return (
    <div ref={ref} className={cn("scroll-fade", className)} data-axis={axis}>
      {children}
    </div>
  );
};
