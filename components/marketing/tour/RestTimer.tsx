"use client";

import { SkipNextIcon, TimerIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { ADVANCE, FIT_BOX, fitFont } from "@/components/marketing/tour/mock-ui";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;

/** The clock's share of the bar at most (the app's `CLOCK_MAX`), in %. */
const CLOCK_MAX = 36;
/** What shares the clock's zone with the digits: the timer glyph and the
 * gap after it, in px. */
const CLOCK_GLYPH = 13 + 4;
/** The countdown's size: 21 px (`text-3xl`), shrinking to what the clock's
 * cap leaves (`adjustsFontSizeToFit`), measured against the bar's line (a
 * `FIT_BOX` whose width never depends on the clock). */
const CLOCK_FONT = `min(21px, calc((${CLOCK_MAX}cqw - ${CLOCK_GLYPH}px) / ${(4 * ADVANCE.clock).toFixed(2)}))`;

/** One − or + of the rest (`RestTimer`'s shift): the preset it moves by.
 * The two share the left zone, each at least 44 dp, the preset shrinking to
 * 75 % before it would clip (the 16rem phone). Numbers and the "s" read the
 * same in both languages. */
const Shift = ({ sign }: { sign: 1 | -1 }) => {
  const label = `${sign > 0 ? "+" : "−"}${WORKOUT.restStep} s`;
  return (
    <span
      className={cn(
        "flex min-h-[31px] max-w-12 min-w-[31px] flex-1 basis-0 items-center justify-center rounded-[6px] border px-1 font-semibold whitespace-nowrap tabular-nums",
        FIT_BOX,
        sign > 0
          ? "border-brand/30 bg-brand/10 text-brand"
          : "border-ink-700 bg-ink-800 text-ink-300",
      )}
    >
      <span
        className="truncate"
        style={{
          fontSize: `max(7.5px, ${fitFont(label, 10, ADVANCE.sansSemibold)})`,
        }}
      >
        {label}
      </span>
    </span>
  );
};

/**
 * The rest, as the top of the workout's docked unit (the app's `RestTimer`
 * since `ddbd9596`): a progress line along its top edge (what is left), then
 * one line in three zones: ONE "−" and ONE "+" by the rest preset together on
 * the left, the countdown CENTRED on the bar, and Skip as a glyph on the
 * right. The side zones share the room the clock leaves equally and the
 * clock takes its own width (36 % at most), so it keeps the bar's middle and
 * nothing moves as it ticks.
 *
 * `left` is the countdown in seconds; `instant` drops every transition (the
 * loop's seam). A new rest is a new timer (key it, as the app does), so its
 * line and clock start whole instead of running back up.
 */
export const RestTimer = ({
  left,
  instant,
}: {
  left: number;
  instant: boolean;
}) => (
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
    <div className={cn("flex items-center gap-1.5 px-3 py-1", FIT_BOX)}>
      <span className="flex min-w-0 flex-1 basis-0 items-center gap-1">
        <Shift sign={-1} />
        <Shift sign={1} />
      </span>
      <span
        className="flex min-h-[31px] shrink-0 items-center gap-1 text-brand"
        style={{ maxWidth: `${CLOCK_MAX}%` }}
      >
        <TimerIcon size={13} className="shrink-0" />
        <span
          className="leading-[26px] font-bold whitespace-nowrap"
          style={{ fontSize: CLOCK_FONT }}
        >
          <MockClock seconds={left} trend={-1} animated={!instant} />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 basis-0 justify-end">
        <span className="flex h-[31px] w-[31px] items-center justify-center rounded-full bg-brand/15 text-brand">
          <SkipNextIcon size={14} />
        </span>
      </span>
    </div>
  </div>
);
