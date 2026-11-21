"use client";

import {
  BookIcon,
  CheckIcon,
  DumbbellIcon,
  EditIcon,
  FlameIcon,
  MinusIcon,
  PlusIcon,
  SkipIcon,
  SwapIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import {
  FADE_X,
  MockCard,
  MockLabel,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;
const SET_NUMBERS = Array.from({ length: WORKOUT.plan.sets }, (_, i) => i + 1);

/** The app's `UnitSuffix`: the unit in a fixed box at the field's right. */
const Field = ({ value, unit }: { value: string; unit: string }) => (
  <span className="flex min-h-[30px] min-w-0 flex-1 overflow-hidden rounded-[6px] border border-ink-500 bg-ink-900">
    <span className="flex min-w-0 flex-1 items-center px-2 text-[11px] text-ink-50 tabular-nums">
      {value}
    </span>
    <span className="flex items-center border-l border-ink-700 bg-ink-850 px-1.5 font-mono text-[7.5px] font-medium tracking-wider text-ink-400 uppercase">
      {unit}
    </span>
  </span>
);

/** A logged set (`LoggedRow`): the lime ✓ disc, the weight that opens its
 * plates (dotted), the reps and the effort, and the pencil that reopens it.
 * `landing` draws the disc in, on the beat the set is logged. */
const LoggedRow = ({ n, landing }: { n: number; landing: boolean }) => {
  const t = useT();
  return (
    <div className="flex min-h-[26px] items-center rounded-[6px] bg-ink-850 py-px pr-px pl-2">
      <span
        className={cn(
          "mr-[7px] flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-brand text-brand-contrast",
          landing && "animate-check-in",
        )}
      >
        <CheckIcon size={9} strokeWidth={2.6} />
      </span>
      <span className="w-5 shrink-0 text-[8.5px] font-semibold text-ink-400">
        {n}
      </span>
      <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-ink-100">
        <span className="underline decoration-ink-500 decoration-dotted underline-offset-2">
          {WORKOUT.kg} kg
        </span>{" "}
        × {WORKOUT.plan.reps} @ {t("tour.mock.train.hard")}
      </span>
      <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center text-ink-400">
        <EditIcon size={11} />
      </span>
    </div>
  );
};

/** The set being filled (`ActiveSetRow`): the mono target line, the weight
 * and reps fields, then Skip set, the load sheet and the lime check, which
 * `pressing` taps. */
const LiveRow = ({
  n,
  target,
  pressing,
}: {
  n: number;
  target: string;
  pressing: boolean;
}) => {
  const t = useT();
  return (
    <div className="rounded-[6px] border border-brand/40 bg-ink-850 px-2 py-1.5">
      <MockLabel
        tone="brand"
        className="mb-1.5 truncate text-[7.5px] leading-[11px]"
      >
        {t("tour.mock.train.setN", { n })} | {target}
      </MockLabel>
      <div className="flex gap-1.5">
        <Field value={String(WORKOUT.kg)} unit="kg" />
        <Field
          value={String(WORKOUT.plan.reps)}
          unit={t("tour.mock.train.reps")}
        />
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className="min-h-7 min-w-0 flex-1" />
        <span className="flex shrink-0 flex-col items-center gap-px px-1 text-ink-400">
          <SkipIcon size={11} />
          <span className="text-[7px] leading-[9px] font-semibold">
            {t("tour.mock.train.skipSet")}
          </span>
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-ink-700 bg-ink-800 text-ink-400">
          <DumbbellIcon size={12} />
        </span>
        <span
          className={cn(
            "relative flex h-7 w-8 shrink-0 items-center justify-center rounded-[6px] bg-brand text-brand-contrast transition-[scale] duration-[110ms] ease-out",
            pressing && "scale-[0.94]",
          )}
        >
          <CheckIcon size={15} strokeWidth={2.2} />
          {pressing && <MockTap />}
        </span>
      </div>
    </div>
  );
};

/** A set not reached yet (`PendingRow`): the plan, dimmed. */
const PendingRow = ({ n, target }: { n: number; target: string }) => (
  <div className="flex min-h-[26px] items-center rounded-[6px] bg-ink-850/40 px-2">
    <span className="w-5 shrink-0 text-[8.5px] font-semibold text-ink-500">
      {n}
    </span>
    <span className="min-w-0 truncate text-[8.5px] text-ink-500">{target}</span>
  </div>
);

/** One −/+ pair of the card's control bar (`StepGroup`), its step between. */
const Steps = ({ step }: { step: number }) => (
  <span className="flex min-w-0 flex-1 items-center gap-0.5">
    <span className="flex min-h-7 flex-1 items-center justify-center rounded-[6px] border border-ink-700 bg-ink-800 text-ink-400">
      <MinusIcon size={11} />
    </span>
    <span className="min-w-[16px] text-center text-[8.5px] font-bold text-brand">
      {step}
    </span>
    <span className="flex min-h-7 flex-1 items-center justify-center rounded-[6px] border border-ink-700 bg-ink-800 text-brand">
      <PlusIcon size={11} />
    </span>
  </span>
);

/**
 * The exercise in view, as the app's `ExerciseCard` draws it (without the
 * line-art still, which would push the sets under the rest bar): the name
 * and its note / swap / skip / guide buttons, the last time it was trained,
 * the four planned sets and the one control bar that drives the live set.
 * `live` is the set being filled; the ones before it are logged.
 */
export const WorkoutCard = ({
  live,
  pressing,
  landing,
}: {
  live: number;
  /** The live set's check is being tapped. */
  pressing: boolean;
  /** The set before `live` was logged on this beat. */
  landing: boolean;
}) => {
  const t = useT();
  const target = t("tour.mock.train.target", { reps: WORKOUT.plan.reps });
  return (
    <MockCard>
      <div className="flex items-center">
        <p className="min-w-0 flex-1 truncate pr-1.5 text-[11px] leading-[14px] font-semibold text-ink-50">
          {t("tour.mock.train.exercise")}
        </p>
        <span className="flex shrink-0 items-center text-ink-400">
          <span className="relative flex h-6 w-6 items-center justify-center">
            <EditIcon size={11} />
            <span className="absolute top-[3px] right-[3px] flex h-2 w-2 items-center justify-center rounded-full bg-ink-700 text-brand">
              <PlusIcon size={6} strokeWidth={3} />
            </span>
          </span>
          <span className="flex h-6 w-6 items-center justify-center">
            <SwapIcon size={12} />
          </span>
          <span className="flex h-6 w-6 items-center justify-center">
            <SkipIcon size={12} />
          </span>
          <span className="ml-1 flex h-[25px] w-[25px] items-center justify-center rounded-full border border-brand/30 bg-brand/10 text-brand">
            <BookIcon size={12} />
          </span>
        </span>
      </div>

      <p className="mt-1.5 text-[8.5px] leading-[11px] text-ink-400">
        {t("tour.mock.train.lastTraining")}
      </p>
      <div
        className="mt-1 flex gap-1 overflow-hidden"
        style={{ maskImage: FADE_X }}
      >
        {WORKOUT.lastTraining.map((set, i) => (
          <span
            key={i}
            className="flex min-h-[26px] shrink-0 items-center rounded-[6px] bg-ink-850 px-2 whitespace-nowrap"
          >
            <span className="text-[10px] font-medium text-ink-100 underline decoration-ink-500 decoration-dotted underline-offset-2">
              {set.kg} kg
            </span>
            <span className="text-[8.5px] text-ink-400">
              &nbsp;× {set.reps}
            </span>
            {set.failure ? (
              <FlameIcon size={9} className="ml-1 text-red-500" />
            ) : (
              <span className="text-[8.5px] font-semibold text-ink-200">
                &nbsp;@ {t("tour.mock.train.hard")}
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="mt-2 space-y-1">
        {SET_NUMBERS.map((n) =>
          n < live ? (
            <LoggedRow key={n} n={n} landing={landing && n === live - 1} />
          ) : n === live ? (
            <LiveRow key={n} n={n} target={target} pressing={pressing} />
          ) : (
            <PendingRow key={n} n={n} target={target} />
          ),
        )}
      </div>

      <div className="mt-2 flex items-end gap-1.5 border-t border-ink-800 pt-2">
        <Steps step={5} />
        <span className="w-px self-stretch bg-ink-800" />
        <Steps step={1} />
        <span className="w-px self-stretch bg-ink-800" />
        <span className="flex min-h-7 shrink-0 items-center rounded-[6px] border border-brand/40 bg-brand/10 px-2 text-[8.5px] font-semibold text-brand">
          {t("tour.mock.train.hard")}
        </span>
      </div>
    </MockCard>
  );
};
