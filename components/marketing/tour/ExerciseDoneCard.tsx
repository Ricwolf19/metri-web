"use client";

import { CheckIcon, ChevronRightIcon, PlusIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { CARD_IN, delayStyle } from "@/components/marketing/tour/live";
import {
  ADVANCE,
  FIT_BOX,
  fitFont,
  MockButton,
  MockCard,
  MockLabel,
  MockStatRow,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;

/** The app's entrance (`ExerciseDoneCard`): the card rises, its check pops
 * in 120 ms later, then the meter fills set by set, 200 ms in and 70 ms
 * apart. */
const CHECK_DELAY_MS = 120;
const MARK_DELAY_MS = 200;
const MARK_STEP_MS = 70;
const MARK_IN = "animate-[metri-screen-in_180ms_ease-out_both]";

/** Numbers as the app's `num` writes them in both languages: grouped from
 * 1,000, a point for the decimals. */
const num = (n: number) => n.toLocaleString("en-US");

/** Every set of the bench went 70 × 10 (`DEMO.workout`). */
const setKg =
  WORKOUT.barKg +
  2 * [...WORKOUT.sidePlates, WORKOUT.addedPlate].reduce((a, b) => a + b, 0);
const volumeKg = WORKOUT.plan.sets * setKg * WORKOUT.plan.reps;
const lastVolumeKg = WORKOUT.lastTraining.reduce(
  (sum, set) => sum + set.kg * set.reps,
  0,
);

/** The card's values mix digits with units and spaces ("70 kg × 10"), which
 * run narrower than `ADVANCE.value`'s digit runs: 0.50 to 0.53 em a
 * character in Geist bold, so 0.56 keeps a margin and lets them stand at
 * full size where the app's would. */
const VALUE_ADVANCE = 0.56;

/** One number of the card (`Cell`): its name over it, both on one line, the
 * name shrinking to 75 % and the value to 60 % before they would clip. */
const Cell = ({ label, value }: { label: string; value: string }) => (
  <div className={cn("min-w-0 flex-1", FIT_BOX)}>
    <MockLabel
      className="truncate"
      style={{ fontSize: `max(6px, ${fitFont(label, 8, ADVANCE.mono)})` }}
    >
      {label}
    </MockLabel>
    <p
      className="mt-0.5 truncate text-[12.5px] leading-[16px] font-bold whitespace-nowrap text-ink-50 tabular-nums"
      style={{
        fontSize: `max(7.5px, ${fitFont(value, 12.5, VALUE_ADVANCE)})`,
      }}
    >
      {value}
    </p>
  </div>
);

/**
 * The bench press's finish (the app's `ExerciseDoneCard`): once its plan is
 * settled the session stays on the exercise and this card closes the page,
 * the one card on it. A check and "Exercise complete", the four sets as a
 * meter, sets against the plan, the top set and the volume, the change
 * against "Last training" in neutral numbers, the exercise up next, then the
 * two ways on side by side: "Add a set" and "Next exercise", the screen's
 * one lime action. Its labels wrap, as the app's buttons do.
 *
 * `landing` plays the entrance (the plan was settled on this beat); otherwise
 * it is drawn whole. `data-anchor="done"` is where the screen scrolls to.
 */
export const ExerciseDoneCard = ({ landing }: { landing: boolean }) => {
  const t = useT();
  const change = [
    `+${num(volumeKg - lastVolumeKg)} kg`,
    t("tour.mock.train.e1rm", { pct: `+${WORKOUT.e1rmGainPct} %` }),
  ].join(" · ");
  return (
    <div data-anchor="done" className={cn("mt-2.5", landing && CARD_IN)}>
      <MockCard>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-brand text-brand-contrast",
              landing && "animate-check-in",
            )}
            style={landing ? delayStyle(CHECK_DELAY_MS) : undefined}
          >
            <CheckIcon size={14} strokeWidth={2.5} />
          </span>
          <p className="min-w-0 flex-1 text-[11px] leading-[14px] font-semibold text-ink-50">
            {t("tour.mock.train.doneTitle")}
          </p>
        </div>

        <div className="mt-2.5 flex gap-[3px]">
          {Array.from({ length: WORKOUT.plan.sets }, (_, i) => (
            <span
              key={i}
              className="h-1 flex-1 overflow-hidden rounded-full bg-ink-700"
            >
              <span
                className={cn(
                  "block h-full rounded-full bg-brand",
                  landing && MARK_IN,
                )}
                style={
                  landing
                    ? delayStyle(MARK_DELAY_MS + i * MARK_STEP_MS)
                    : undefined
                }
              />
            </span>
          ))}
        </div>

        <MockStatRow className="mt-2.5">
          <Cell
            label={t("tour.mock.train.doneSets")}
            value={`${WORKOUT.plan.sets}/${WORKOUT.plan.sets}`}
          />
          <Cell
            label={t("tour.mock.train.doneBest")}
            value={`${setKg} kg × ${WORKOUT.plan.reps}`}
          />
          <Cell
            label={t("tour.mock.train.doneVolume")}
            value={`${num(volumeKg)} kg`}
          />
        </MockStatRow>

        <p className="mt-2 text-[10px] leading-[14px] text-ink-300">
          {t("tour.mock.train.vsLast", { change })}
        </p>

        <p className="mt-2.5 truncate text-[8.5px] leading-[11px] text-ink-400">
          {t("tour.mock.train.upNext")}
        </p>
        <div className="mt-1.5 flex gap-1.5">
          <MockButton className="flex-1 gap-0.5 border-brand/30 bg-brand/10 px-1.5 py-1 leading-[12px] whitespace-normal text-brand">
            <PlusIcon size={11} className="shrink-0" />
            {t("tour.mock.train.addSet")}
          </MockButton>
          <MockButton
            variant="brand"
            className="flex-1 gap-0.5 px-1.5 py-1 leading-[12px] whitespace-normal"
          >
            {t("tour.mock.train.nextExercise")}
            <ChevronRightIcon size={13} className="shrink-0" />
          </MockButton>
        </div>
      </MockCard>
    </div>
  );
};
