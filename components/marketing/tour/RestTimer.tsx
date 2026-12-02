"use client";

import { CheckIcon, TimerIcon, XIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { CARD_IN } from "@/components/marketing/tour/live";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;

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
 * a progress line along its top edge (what is left), then one line: the
 * countdown in a fixed slot as wide as "5:00" (the cap, so nothing beside it
 * moves as it ticks), ONE "−" and ONE "+" by the rest preset, and Skip. Once
 * the rest is over, Ready fills the countdown's slot, the "−" dims in place
 * and Skip goes.
 *
 * `left` is the countdown in seconds, `landing` draws Ready in, and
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
        <span className="relative flex min-h-[31px] shrink-0 items-center">
          {/* The widest reading, never seen: it holds the slot's width. */}
          <span aria-hidden className="flex items-center gap-1 opacity-0">
            <span className="w-[13px]" />
            <span className="text-[21px] leading-[26px] font-bold tabular-nums">
              5:00
            </span>
          </span>
          {over ? (
            <span
              className={cn(
                "absolute inset-0 flex items-center justify-center gap-0.5 rounded-full bg-brand text-[10px] font-semibold text-brand-contrast",
                landing && CARD_IN,
              )}
            >
              {t("tour.mock.train.ready")}
              <CheckIcon
                size={11}
                strokeWidth={2.4}
                className={cn(landing && "animate-check-in")}
              />
            </span>
          ) : (
            <span className="absolute inset-0 flex items-center gap-1 text-brand">
              <TimerIcon size={13} className="shrink-0" />
              <span className="text-[21px] leading-[26px] font-bold">
                <MockClock seconds={left} trend={-1} animated={!instant} />
              </span>
            </span>
          )}
        </span>
        <Shift sign={-1} dimmed={over} />
        <Shift sign={1} dimmed={false} />
        <span className="flex-1" />
        {!over && (
          <span className="flex min-h-[31px] shrink-0 items-center gap-1 rounded-full bg-brand/15 px-2.5 text-[10px] font-semibold text-brand">
            {t("tour.mock.train.skip")}
            <XIcon size={11} />
          </span>
        )}
      </div>
    </div>
  );
};
