"use client";

import { XIcon } from "@/components/icons";
import { DEMO, type DemoDay } from "@/components/marketing/tour/demo";
import { GLIDE } from "@/components/marketing/tour/live";
import { MockCard } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Index of today in `DEMO.strip` (second week, Monday-first). */
const TODAY = 7 + DEMO.today.weekday;

/** The mark under a date, as `WeekStrip`'s `DayMark`: trained a lime dot,
 * other activity a grey dot, rest a grey ring, missed a red cross. */
const DayMark = ({ mark }: { mark: DemoDay }) => (
  <span className="flex h-[7px] w-[7px] items-center justify-center">
    {mark === "trained" || mark === "active" ? (
      <span
        className={cn(
          "h-1 w-1 rounded-full",
          mark === "trained" ? "bg-brand" : "bg-ink-400",
        )}
      />
    ) : mark === "rest" ? (
      <span className="h-[5.5px] w-[5.5px] rounded-full border border-ink-500" />
    ) : mark === "missed" ? (
      <XIcon size={7} strokeWidth={3} className="text-red-500" />
    ) : null}
  </span>
);

/**
 * The calendar's week strip (app `WeekStrip`, at the top of Metrics): the
 * persona's last two weeks, Monday first, a date disc over each day's mark,
 * today ringed in lime and the days after it dimmed. Seven days fit across;
 * the strip opens on the current week, so `thisWeek` glides it there.
 */
export const MockWeekStrip = ({
  thisWeek,
  instant,
}: {
  /** The current week in view (false: the week before it). */
  thisWeek: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const letters = t("tour.mock.weekdays").split(",");
  return (
    <MockCard tone="sunken" className="overflow-hidden px-2 py-2">
      <div
        className={cn("flex w-[200%]", !instant && GLIDE)}
        style={thisWeek ? { transform: "translateX(-50%)" } : undefined}
      >
        {DEMO.strip.map((mark, i) => {
          const isToday = i === TODAY;
          const future = i > TODAY;
          return (
            <div
              key={i}
              className="flex w-[calc(100%/14)] flex-col items-center gap-[3px]"
            >
              <span className="font-mono text-[7px] leading-[9px] font-medium text-ink-400 uppercase">
                {letters[i % 7]}
              </span>
              <span
                className={cn(
                  "flex h-[22px] w-[22px] items-center justify-center rounded-full text-[8.5px]",
                  isToday
                    ? "border border-brand/50 font-semibold text-brand"
                    : future
                      ? "text-ink-500"
                      : "text-ink-300",
                )}
              >
                {DEMO.stripMonday + i}
              </span>
              <DayMark mark={mark} />
            </div>
          );
        })}
      </div>
    </MockCard>
  );
};
