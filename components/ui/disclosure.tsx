"use client";

import { cn } from "@/lib/utils";

/** Longer than the fold (`.disclosure[data-closing]` in globals.css), in case
 * its `transitionend` never arrives. */
const FOLD_FALLBACK_MS = 300;

/** Disclosures folding shut right now, each with the call that stops it. */
const folding = new WeakMap<HTMLDetailsElement, () => void>();

const foldsInstantly = () =>
  !CSS.supports("selector(::details-content)") ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Folds the body away while the element is still open, then closes it. */
const fold = (details: HTMLDetailsElement) => {
  let timer = 0;
  const onEnd = (e: TransitionEvent) => {
    if (e.target === details && e.propertyName === "grid-template-rows")
      finish();
  };
  const stop = () => {
    window.clearTimeout(timer);
    details.removeEventListener("transitionend", onEnd);
    folding.delete(details);
    delete details.dataset.closing;
  };
  const finish = () => {
    stop();
    details.open = false;
  };
  details.dataset.closing = "";
  details.addEventListener("transitionend", onEnd);
  timer = window.setTimeout(finish, FOLD_FALLBACK_MS);
  folding.set(details, stop);
};

/**
 * A native `<details>` (keyboard, screen reader and find-in-page support for
 * free) whose body eases open and shut: the `.disclosure` rules in
 * globals.css. Opening is CSS alone; closing waits for the fold, because
 * WebKit stops drawing the body the moment `open` is removed. A press during
 * the fold keeps it open. The browser's marker is hidden: draw a chevron in
 * the `<summary>` and turn it with `group-disclosure-open:`, not
 * `group-open:`, so it turns as the fold starts.
 */
export const Disclosure = ({
  className,
  onClick,
  ...props
}: React.ComponentProps<"details">) => (
  <details
    className={cn("disclosure", className)}
    onClick={(e) => {
      onClick?.(e);
      const details = e.currentTarget;
      const summary =
        e.target instanceof Element ? e.target.closest("summary") : null;
      if (e.defaultPrevented || summary?.parentElement !== details) return;
      const stop = folding.get(details);
      if (stop) {
        e.preventDefault();
        stop();
      } else if (details.open && !foldsInstantly()) {
        e.preventDefault();
        fold(details);
      }
    }}
    {...props}
  />
);
