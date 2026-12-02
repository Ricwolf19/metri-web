"use client";

import {
  AlarmIcon,
  CheckIcon,
  SkipNextIcon,
  TimerIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { CARD_IN } from "@/components/marketing/tour/live";
import { ADVANCE, FIT_BOX, fitFont } from "@/components/marketing/tour/mock-ui";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;

/** What shares the countdown's zone: the timer glyph and the gap after it,
 * in px. */
const CLOCK_GLYPH = 13 + 4;

/** One − or + of the rest (`RestTimer`'s shift): the preset it moves by.
 * Numbers and the "s" read the same in both languages. */
const Shift = ({ sign, dimmed }: { sign: 1 | -1; dimmed: boolean }) => (
  <span
    className={cn(
      "flex min-h-[31px] min-w-[31px] shrink-0 items-center justify-center rounded-[6px] border px-2 text-[10px] font-semibold tabular-nums",
      sign > 0
        ? "border-brand/30 bg-brand/10 text-brand"
        : "border-ink-700 bg-ink-800 text-ink-300",
      dimmed && "opacity-40",
    )}
  >
    {sign > 0 ? "+" : "−"}
    {WORKOUT.restStep} s
  </span>
);

/**
 * The rest, as the top of the workout's docked unit (the app's `RestTimer`):
 * a progress line along its top edge (what is left), then one line in three
 * zones: the countdown on the left, ONE "−" and ONE "+" by the rest preset
 * CENTRED on the bar, and Skip as a glyph on the right. The side zones share
 * the room left over equally, so the pair keeps the bar's middle and nothing
 * moves as the countdown ticks. Once the rest is over, the clock's zone says
 * so in words ("Rest over", the overrun counting up beside an alarm), the
 * "−" dims in place and Ready, filled, takes Skip's place.
 *
 * `left` is the countdown in seconds, `landing` draws the rest's end in, and
 * `instant` drops every transition (the loop's seam).
 */
export const RestTimer = ({
  left,
  landing,
  instant,
}: {
  left: number;
  landing: boolean;
  instant: boolean;
}) => {
  const t = useT();
  const over = left === 0;
  const restOver = t("tour.mock.train.restOver");
  const ready = t("tour.mock.train.ready");
  return (
    <div>
      <div className="h-[3px] bg-ink-700">
        <div
          className={cn(
            "h-full bg-brand",
            !instant && "transition-[width] duration-500 ease-out",
          )}
          style={{ width: `${(left / WORKOUT.restSec) * 100}%` }}
        />
      </div>
      <div className="flex items-center gap-1.5 px-3 py-1">
        <span className={cn("flex min-h-[31px] min-w-0 flex-1", FIT_BOX)}>
          {over ? (
            <span
              className={cn(
                "flex min-w-0 flex-col justify-center",
                landing && CARD_IN,
              )}
            >
              <span
                className="block truncate leading-[13px] font-semibold text-ink-50"
                style={{
                  fontSize: fitFont(restOver, 10, ADVANCE.sansSemibold),
                }}
              >
                {restOver}
              </span>
              <span className="flex items-center gap-0.5 text-[11px] leading-[14px] font-bold text-ink-300 tabular-nums">
                <AlarmIcon size={11} className="shrink-0 text-brand" />
                +0:00
              </span>
            </span>
          ) : (
            // The app fits the countdown to its zone (`adjustsFontSizeToFit`):
            // "3:00" in what the glyph leaves.
            <span className="flex min-w-0 items-center gap-1 text-brand">
              <TimerIcon size={13} className="shrink-0" />
              <span
                className="leading-[26px] font-bold whitespace-nowrap"
                style={{
                  fontSize: fitFont("0:00", 21, ADVANCE.clock, CLOCK_GLYPH),
                }}
              >
                <MockClock seconds={left} trend={-1} animated={!instant} />
              </span>
            </span>
          )}
        </span>
        <Shift sign={-1} dimmed={over} />
        <Shift sign={1} dimmed={false} />
        <span className={cn("flex min-w-0 flex-1 justify-end", FIT_BOX)}>
          {over ? (
            <span
              className={cn(
                "flex min-h-[31px] min-w-0 items-center justify-center gap-0.5 rounded-full bg-brand px-2 font-semibold text-brand-contrast",
                landing && CARD_IN,
              )}
            >
              {/* The label shrinks to what the padding and the check
                  leave (16 + 2 + 11 px), as the app's does. */}
              <span
                className="truncate"
                style={{
                  fontSize: fitFont(ready, 10, ADVANCE.sansSemibold, 29),
                }}
              >
                {ready}
              </span>
              <CheckIcon
                size={11}
                strokeWidth={2.4}
                className={cn("shrink-0", landing && "animate-check-in")}
              />
            </span>
          ) : (
            <span className="flex h-[31px] w-[31px] items-center justify-center rounded-full bg-brand/15 text-brand">
              <SkipNextIcon size={14} />
            </span>
          )}
        </span>
      </div>
    </div>
  );
};
