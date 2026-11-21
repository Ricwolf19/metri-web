"use client";

import NumberFlow from "@number-flow/react";

const SECONDS = { minimumIntegerDigits: 2 } as const;
/** The tens of seconds wrap at 5, so a roll past a minute spins the right way. */
const SECONDS_DIGITS = { 1: { max: 5 } };

/**
 * A clock as the app's `mmss` prints it ("41:52", "3:00"), its digits
 * rolling when it changes. `trend` fixes the spin: 1 for the elapsed clock,
 * which only runs forward, -1 for a countdown. `animated` is off on the seam.
 */
export const MockClock = ({
  seconds,
  trend,
  animated,
}: {
  seconds: number;
  trend: 1 | -1;
  animated: boolean;
}) => (
  <span translate="no" className="tabular-nums">
    <NumberFlow
      value={Math.floor(seconds / 60)}
      locales="en-US"
      trend={trend}
      animated={animated}
    />
    :
    <NumberFlow
      value={seconds % 60}
      locales="en-US"
      format={SECONDS}
      digits={SECONDS_DIGITS}
      trend={trend}
      animated={animated}
    />
  </span>
);
