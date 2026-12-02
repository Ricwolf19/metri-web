"use client";

import {
  BookIcon,
  CheckIcon,
  ChevronDownIcon,
  EditIcon,
  FlameIcon,
  PlusIcon,
  SkipIcon,
  SwapIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import {
  FADE_X,
  MockCard,
  MockIconButton,
  MockLabel,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;
const SET_NUMBERS = Array.from({ length: WORKOUT.plan.sets }, (_, i) => i + 1);

/** One side's plates as the app writes them: "25 + 2.5", heaviest first. */
const sidePlates = (plates: readonly number[]) => plates.join(" + ");

/** A set row's number field (`SetInput`, and the weight's `LoadPickerField`
 * that looks the same): the number, the unit in its own box. `pressing`
 * taps it (the weight opens the load sheet, never a keyboard). */
const Field = ({
  value,
  unit,
  pressing = false,
}: {
  value: React.ReactNode;
  unit: string;
  pressing?: boolean;
}) => (
  <span className="relative flex min-h-[32px] min-w-0 flex-1 overflow-hidden rounded-[6px] border border-ink-500 bg-ink-900">
    <span className="flex min-w-0 flex-1 items-center px-2 text-[11px] text-ink-50 tabular-nums">
      {value}
    </span>
    <span className="flex items-center border-l border-ink-700 bg-ink-850 px-1.5 font-mono text-[7.5px] font-medium tracking-wider text-ink-400 uppercase">
      {unit}
    </span>
    {pressing && <MockTap />}
  </span>
);

/** A logged set (`LoggedRow`): the lime ✓ disc, the weight that opens its
 * plates (dotted), the reps and the effort, and the pencil that reopens it.
 * `landing` draws the disc in, on the beat the set is logged. */
const LoggedRow = ({
  n,
  kg,
  landing,
}: {
  n: number;
  kg: number;
  landing: boolean;
}) => {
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
          {kg} kg
        </span>{" "}
        × {WORKOUT.plan.reps} @ {t("tour.mock.train.hard")}
      </span>
      <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center text-ink-400">
        <EditIcon size={11} />
      </span>
    </div>
  );
};

/**
 * The set being filled (`ActiveSetRow`): one mono header with the target and,
 * in its corner, Skip; the weight (a tap opens the load sheet) and the reps;
 * then the load in words, the bar as a chip over one side's plates, and the
 * lime check.
 */
const LiveRow = ({
  n,
  kg,
  plates,
  pressingWeight,
  pressingCheck,
  instant,
}: {
  n: number;
  kg: number;
  plates: readonly number[];
  pressingWeight: boolean;
  pressingCheck: boolean;
  instant: boolean;
}) => {
  const t = useT();
  return (
    <div className="rounded-[6px] border border-brand/40 bg-ink-850 px-2 pt-[7px] pb-1.5">
      <div className="mb-[7px] flex items-center">
        <MockLabel
          tone="brand"
          className="min-w-0 flex-1 truncate text-[7.5px] leading-[11px]"
        >
          {t("tour.mock.train.setN", { n })} |{" "}
          {t("tour.mock.train.target", { reps: WORKOUT.plan.reps })}
        </MockLabel>
        <SkipIcon size={12} className="ml-1.5 shrink-0 text-ink-400" />
      </div>
      <div className="flex gap-1.5">
        <Field
          value={<MockRoll value={kg} animated={!instant} />}
          unit="kg"
          pressing={pressingWeight}
        />
        <Field value={WORKOUT.plan.reps} unit={t("tour.mock.train.reps")} />
      </div>
      <div className="mt-1.5 flex items-start gap-1.5">
        <span className="min-w-0 flex-1">
          <span className="flex min-h-[24px] items-center">
            <span className="flex items-center gap-0.5 rounded-full border border-ink-600 bg-ink-900 py-[3px] pr-1.5 pl-2 text-[9.5px] leading-[12px] font-semibold text-ink-100">
              {t("tour.mock.train.kitBar", { kg: WORKOUT.barKg })}
              <ChevronDownIcon size={10} className="text-ink-400" />
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[9.5px] leading-[12px] text-ink-100 tabular-nums">
            <span className="text-ink-400">
              {t("tour.mock.train.eachSide")}:{" "}
            </span>
            {sidePlates(plates)} kg
          </span>
        </span>
        <span
          className={cn(
            "relative flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-[6px] bg-brand text-brand-contrast transition-[scale] duration-[110ms] ease-out",
            pressingCheck && "scale-[0.94]",
          )}
        >
          <CheckIcon size={15} strokeWidth={2.2} />
          {pressingCheck && <MockTap />}
        </span>
      </div>
    </div>
  );
};

/** A set not reached yet (`PendingRow`): the plan, dimmed. */
const PendingRow = ({ n }: { n: number }) => {
  const t = useT();
  return (
    <div className="flex min-h-[24px] items-center rounded-[6px] bg-ink-850/40 px-2">
      <span className="w-5 shrink-0 text-[8.5px] font-semibold text-ink-500">
        {n}
      </span>
      <span className="min-w-0 truncate text-[8.5px] text-ink-500">
        {t("tour.mock.train.target", { reps: WORKOUT.plan.reps })}
      </span>
    </div>
  );
};

/**
 * The exercise in view, as the app's `ExerciseCard` draws it (without the
 * line-art still, which would push the sets under the docked bar): the name
 * and its note / swap / skip / guide buttons, the last time it was trained,
 * and the four planned sets. `live` is the set being filled; the ones before
 * it are logged at `kg`, the live one shows `kg` on `plates` a side. The
 * ± and effort controls are not here: they are the screen's docked bar.
 */
export const WorkoutCard = ({
  live,
  kg,
  plates,
  pressingWeight,
  pressingCheck,
  landing,
  instant,
}: {
  live: number;
  kg: number;
  plates: readonly number[];
  pressingWeight: boolean;
  pressingCheck: boolean;
  /** The set before `live` was logged on this beat. */
  landing: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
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
          <MockIconButton tone="tint" className="ml-1">
            <BookIcon size={11} />
          </MockIconButton>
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
                &nbsp;{t("tour.mock.train.hard")}
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="mt-2 space-y-1">
        {SET_NUMBERS.map((n) =>
          n < live ? (
            <LoggedRow
              key={n}
              n={n}
              kg={kg}
              landing={landing && n === live - 1}
            />
          ) : n === live ? (
            <LiveRow
              key={n}
              n={n}
              kg={kg}
              plates={plates}
              pressingWeight={pressingWeight}
              pressingCheck={pressingCheck}
              instant={instant}
            />
          ) : (
            <PendingRow key={n} n={n} />
          ),
        )}
      </div>
    </MockCard>
  );
};
