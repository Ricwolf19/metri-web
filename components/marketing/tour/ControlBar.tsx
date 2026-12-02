"use client";

import { MinusIcon, PlusIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { useT } from "@/lib/i18n";

const WORKOUT = DEMO.workout;

/** Simple mode's bars, hardest fullest (`EffortChip`): Hard fills all three. */
const BAR_HEIGHTS = [4, 7, 10];

/** One −/+ pair (`StepGroup`): its preset small between the buttons over a
 * legend naming what it moves. */
const StepPair = ({ step, legend }: { step: number; legend: string }) => (
  <span className="flex min-w-0 flex-1 items-center gap-0.5">
    <span className="flex min-h-[31px] flex-1 items-center justify-center rounded-[6px] border border-ink-700 bg-ink-800 text-ink-400">
      <MinusIcon size={11} />
    </span>
    <span className="flex min-w-[18px] flex-col items-center">
      <span className="text-[8.5px] leading-[11px] font-bold text-brand">
        {step}
      </span>
      <span className="font-mono text-[6.5px] leading-[8px] font-medium tracking-wider text-ink-400 uppercase">
        {legend}
      </span>
    </span>
    <span className="flex min-h-[31px] flex-1 items-center justify-center rounded-[6px] border border-ink-700 bg-ink-800 text-brand">
      <PlusIcon size={11} />
    </span>
  </span>
);

/**
 * The workout's docked bar (the app's `SessionControlBar`): ± weight (on a
 * bar, per side), ± reps and the effort pick, one row at the 44 dp floor
 * driving whichever set has focus. Foundations logs effort on the simple
 * scale, so the chip draws Hard as three bars.
 */
export const ControlBar = () => {
  const t = useT();
  return (
    <div className="flex items-center gap-1.5 px-3 py-1">
      <StepPair step={WORKOUT.weightStep} legend="kg" />
      <span className="w-px self-stretch bg-ink-800" />
      <StepPair step={WORKOUT.repsStep} legend={t("tour.mock.train.reps")} />
      <span className="w-px self-stretch bg-ink-800" />
      <span className="flex min-h-[31px] w-9 shrink-0 flex-col items-center justify-center gap-0.5 rounded-[6px] border border-brand/40 bg-brand/10">
        <span className="max-w-full truncate font-mono text-[6px] leading-[8px] font-medium tracking-wider text-ink-300 uppercase">
          {t("tour.mock.train.effort")}
        </span>
        <span className="flex items-end gap-px">
          {BAR_HEIGHTS.map((h) => (
            <span
              key={h}
              className="w-[3px] rounded-[1px] bg-brand"
              style={{ height: h }}
            />
          ))}
        </span>
      </span>
    </div>
  );
};
