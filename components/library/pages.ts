/** A pager's slots: page numbers, and `"gap"` where a run is left out. */
export type PageSlot = number | "gap";

/**
 * The pages a numbered pager shows: the first and the last, the current one
 * with `around` on each side, and a gap for each run left out (a run of one
 * page shows that page instead, since a gap would take the same room).
 */
export const pageSlots = (
  page: number,
  total: number,
  around = 1,
): PageSlot[] => {
  const shown = new Set<number>([1, total]);
  for (let n = page - around; n <= page + around; n++) {
    if (n >= 1 && n <= total) shown.add(n);
  }
  const sorted = [...shown].sort((a, b) => a - b);
  const slots: PageSlot[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev === 2) slots.push(prev + 1);
    else if (prev !== undefined && n - prev > 2) slots.push("gap");
    slots.push(n);
  });
  return slots;
};
