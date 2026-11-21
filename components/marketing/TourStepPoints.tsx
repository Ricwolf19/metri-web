"use client";

import { CheckIcon } from "@/components/icons";
import {
  CARD_IN,
  delayStyle,
  RISE_STEP_MS,
} from "@/components/marketing/tour/live";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/** The Iconoir check is a ~20-unit path (`metri-check-draw`). */
const DRAW =
  "[stroke-dasharray:20] animate-[metri-check-draw_300ms_ease-out_both]";
/** A check starts drawing this long after its line starts rising. */
const DRAW_LAG_MS = 120;

/** An app-tour step's three points (`AppTour`). With `play`, they rise one
 * after another from `start` ms, on the phone mocks' card stagger, and their
 * checks draw in on the same stagger. */
export const TourStepPoints = ({
  keys,
  play,
  start,
  className,
}: {
  keys: readonly TranslationKey[];
  play: boolean;
  start: number;
  className?: string;
}) => {
  const t = useT();
  return (
    <ul className={cn("space-y-2.5", className)}>
      {keys.map((k, i) => {
        const at = start + i * RISE_STEP_MS;
        return (
          <li
            key={k}
            className={cn(
              "flex items-start gap-2.5 text-sm text-ink-200",
              play && CARD_IN,
            )}
            style={play ? delayStyle(at) : undefined}
          >
            <CheckIcon
              size={16}
              className={cn("mt-0.5 shrink-0 text-brand", play && DRAW)}
              style={play ? delayStyle(at + DRAW_LAG_MS) : undefined}
            />
            {t(k)}
          </li>
        );
      })}
    </ul>
  );
};
