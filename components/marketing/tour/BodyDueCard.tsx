"use client";

import { monthDayUtc, useDayMonth } from "@/components/marketing/tour/dates";
import { DEMO } from "@/components/marketing/tour/demo";
import { MockButton, MockCard } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/** The persona's two readings (`DEMO.due`), weigh-in first: each one's name,
 * its last day and, once settled, the next day asked for; while owed, the
 * day it has been owed since; and the button that logs it. */
const ROWS: {
  name: TranslationKey;
  last: number;
  next?: number;
  since?: number;
  action: TranslationKey;
}[] = [
  {
    name: "tour.mock.metrics.weighInName",
    last: DEMO.due.weighIn.last,
    next: DEMO.due.weighIn.next,
    action: "tour.mock.metrics.weighIn",
  },
  {
    name: "tour.mock.metrics.checkinName",
    last: DEMO.due.checkIn.last,
    since: DEMO.due.checkIn.since,
    action: "tour.mock.metrics.checkin",
  },
];

/**
 * The weigh-in and the check-in at the head of Metrics' body section (app
 * `BodyDueCard`): each row says where it stands in words as well as ink
 * (overdue in amber, up to date in the lead's ink), with its last reading, the
 * next day asked for when settled, and a compact button, lime only while
 * owed. The
 * rows part on an ink-700 hairline, never a box of their own.
 */
export const BodyDueCard = () => {
  const t = useT();
  const dayMonth = useDayMonth();
  const day = (date: number) => dayMonth(monthDayUtc(date));
  return (
    <MockCard className="mb-2">
      {ROWS.map(({ name, last, next, since, action }, i) => {
        const owed = since != null;
        return (
          <div
            key={name}
            className={cn(
              "flex items-center",
              i > 0 && "mt-2 border-t border-ink-700 pt-2",
            )}
          >
            <span className="min-w-0 flex-1 pr-2">
              <span className="block truncate text-[10px] leading-[13px] font-semibold text-ink-50">
                {t(name)}
              </span>
              <span
                className={cn(
                  "mt-0.5 block text-[10px] leading-[14px]",
                  owed ? "text-amber-500" : "text-ink-300",
                )}
              >
                {owed
                  ? t("tour.mock.metrics.overdueSince", { date: day(since) })
                  : t("tour.mock.metrics.upToDate")}
              </span>
              <span className="mt-0.5 block text-[8.5px] leading-[11px] text-ink-400">
                {[
                  t("tour.mock.metrics.dueLast", { date: day(last) }),
                  next == null
                    ? null
                    : t("tour.mock.metrics.dueNext", { date: day(next) }),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            <MockButton
              variant={owed ? "brand" : "secondary"}
              className="w-auto shrink-0 px-3"
            >
              {t(action)}
            </MockButton>
          </div>
        );
      })}
    </MockCard>
  );
};
