"use client";

import { TapeIcon, XIcon } from "@/components/icons";
import { monthDayUtc, useDayMonth } from "@/components/marketing/tour/dates";
import { DEMO } from "@/components/marketing/tour/demo";
import {
  MockCard,
  MockLabel,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Home's due banner (app `DueBanner`), under the next training while a body
 * reading is owed: the persona's weekly check-in, overdue since Monday
 * (`DEMO.due`), so it reads in amber (lime while only due today, never red):
 * the kicker, what is owed, the line that says since when, why it matters,
 * and its one button into the check-in, lime whatever the state. The cross in
 * the corner hides it until tomorrow. `pressed` draws a finger on the button.
 */
export const DueBanner = ({ pressed }: { pressed: boolean }) => {
  const t = useT();
  const dayMonth = useDayMonth();
  return (
    <MockCard tone="warn" className="relative mt-2">
      {/* Room on the right for the cross. */}
      <div className="pr-6">
        <MockLabel tone="warn">{t("tour.mock.home.dueOverdue")}</MockLabel>
        <p className="mt-0.5 text-[13px] leading-[17px] font-bold text-ink-50">
          {t("tour.mock.home.dueTitle")}
        </p>
      </div>
      <p className="mt-0.5 text-[10px] leading-[15px] text-ink-200">
        {t("tour.mock.home.dueLine", {
          date: dayMonth(monthDayUtc(DEMO.due.checkIn.since)),
        })}
      </p>
      <p className="mt-0.5 text-[10px] leading-[14px] text-ink-300">
        {t("tour.mock.home.dueWhy")}
      </p>
      {/* Its own row: the compact button hugs the start. */}
      <div className="mt-2 flex">
        <span
          className={cn(
            "relative flex min-h-[31px] items-center gap-1 rounded-[6px] bg-brand px-3 text-[10px] font-semibold text-brand-contrast transition-[scale] duration-[110ms] ease-out",
            pressed && "scale-[0.96]",
          )}
        >
          <TapeIcon size={11} />
          {t("tour.mock.metrics.checkin")}
          {pressed && <MockTap />}
        </span>
      </div>
      <span className="absolute top-0.5 right-0.5 flex h-[31px] w-[31px] items-center justify-center text-ink-400">
        <XIcon size={11} />
      </span>
    </MockCard>
  );
};
