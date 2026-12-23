import { shiftDay } from "@/lib/analytics/range";

import type { MessageTrigger } from "./model";

/** A yearly message whose day was missed (a run that failed, a full quota)
 * still goes out this many days later, then waits for next year. */
const YEARLY_GRACE_DAYS = 2;

/** 29 February falls on 1 March in a common year. */
const dayInYear = (year: number, day: string): string =>
  new Date(
    Date.UTC(year, Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))),
  )
    .toISOString()
    .slice(0, 10);

/**
 * The period a message is due for on `today`, or null when it isn't: "once",
 * or the year for a yearly one. `today` and `activatedOn` are days on the
 * operator's clock. A yearly message starts on `sendOn`, its first day, and
 * never answers for a day from before it was switched on.
 */
export const duePeriod = (
  message: { trigger: MessageTrigger; sendOn: string | null },
  today: string,
  activatedOn: string,
): string | null => {
  const { trigger, sendOn } = message;
  if (trigger === "now" || trigger === "signup") return "once";
  if (!sendOn) return null;
  if (trigger === "date") return today >= sendOn ? "once" : null;
  const from = sendOn > activatedOn ? sendOn : activatedOn;
  const year = Number(today.slice(0, 4));
  // Last year's too: a 31 December message may still be owed on 1 January.
  for (const y of [year, year - 1]) {
    const day = dayInYear(y, sendOn);
    const last = shiftDay(day, YEARLY_GRACE_DAYS);
    if (day >= from && today >= day && today <= last) return String(y);
  }
  return null;
};

/** The next day a yearly message goes out, from `today` on. */
export const nextYearly = (sendOn: string, today: string): string => {
  const from = sendOn > today ? sendOn : today;
  const year = Number(from.slice(0, 4));
  const day = dayInYear(year, sendOn);
  return day >= from ? day : dayInYear(year + 1, sendOn);
};
