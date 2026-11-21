/**
 * A small pill link: a roadmap step's guides and calculators (`StepLinks`),
 * the places in `NearbyLinks`. Inside go a 13px icon (`shrink-0
 * text-ink-400`) and the label in a `truncate` span; the list item takes
 * `max-w-full`, so a long label truncates instead of widening the row.
 */
export const linkChipClass =
  "inline-flex max-w-full items-center gap-1.5 rounded-full border border-ink-600 bg-ink-850 px-3 py-1 text-xs font-medium text-ink-200 transition-colors hover:border-brand/40 hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none";
