"use client";

import NumberFlow, { type Format } from "@number-flow/react";

/** One decimal, as the app prints body numbers ("78.1"). */
export const ONE_DECIMAL: Format = {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

/**
 * A number in a phone mock that rolls its digits when a beat changes it. The
 * app prints numbers the same in both languages and without grouping
 * ("1640", "78.1", "-0.4"), so the locale is fixed and grouping is off unless
 * `format` turns it on. `animated` is off on the seam, so it snaps back.
 */
export const MockRoll = ({
  value,
  animated,
  format,
  suffix,
}: {
  value: number;
  animated: boolean;
  format?: Format;
  suffix?: string;
}) => (
  <span translate="no">
    <NumberFlow
      value={value}
      locales="en-US"
      format={{ useGrouping: false, ...format }}
      animated={animated}
      suffix={suffix}
    />
  </span>
);
