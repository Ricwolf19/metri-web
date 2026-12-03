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
import { ExerciseDoneCard } from "@/components/marketing/tour/ExerciseDoneCard";
import {
  MockIconButton,
  MockLabel,
  MockScrollRow,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;
const SET_NUMBERS = Array.from({ length: WORKOUT.plan.sets }, (_, i) => i + 1);

/** One side's plates as the app writes them (`sidePlatesText`): each size
 * once, heaviest first, its count after it when it repeats ("20 + 2.5 × 2"). */
const sidePlates = (plates: readonly number[]) => {
  const counts = new Map<number, number>();
  for (const plate of [...plates].sort((a, b) => b - a)) {
    counts.set(plate, (counts.get(plate) ?? 0) + 1);
  }
  return [...counts]
    .map(([plate, n]) => (n > 1 ? `${plate} × ${n}` : `${plate}`))
    .join(" + ");
};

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
 * `landing` draws the disc in, on the beat the set is logged; `delay` (ms)
 * staggers a time-lapse's sets. */
const LoggedRow = ({
  n,
  kg,
  landing,
  delay,
}: {
  n: number;
  kg: number;
  landing: boolean;
  delay: number;
}) => {
  const t = useT();
  return (
    <div className="flex min-h-[26px] items-center rounded-[6px] bg-ink-850 py-px pr-px pl-2">
      <span
        className={cn(
          "mr-[7px] flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-brand text-brand-contrast",
          landing && "animate-check-in",
        )}
        style={landing && delay ? { animationDelay: `${delay}ms` } : undefined}
      >
        <CheckIcon size={9} strokeWidth={2.6} />
      </span>
      <span className="w-5 shrink-0 text-[8.5px] font-semibold text-ink-400">
        {n}
      </span>
      <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-ink-50">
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
          <span className="mt-0.5 block truncate text-[9.5px] leading-[12px] text-ink-50 tabular-nums">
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

/** Between two sets of a time-lapse landing on one beat. */
const LAPSE_STEP_MS = 180;

/**
 * The exercise in view, as the app's `ExerciseCard` draws its page since
 * `d74ec240`: no card around it and no title (the chip strip names it), so
 * it sits straight on the screen. Its glyphs (note, swap, skip, the guide)
 * centred in one row, the last time it was trained, the four planned sets
 * and, once all four are logged, the finish card that closes the page. The
 * line-art still the app draws above the glyphs is left out: it would push
 * the sets under the docked bar. The ± and effort controls are not here:
 * they are the screen's docked bar.
 *
 * `logged` sets are done at `loggedKg`; the next one is live at `liveKg` on
 * `plates` a side. `landing` lists the sets whose ✓ lands on this beat.
 */
export const WorkoutCard = ({
  logged,
  loggedKg,
  liveKg,
  plates,
  landing,
  pressingWeight,
  pressingCheck,
  instant,
}: {
  logged: number;
  loggedKg: number;
  liveKg: number;
  plates: readonly number[];
  /** Sets (1-based) logged on this beat: their discs draw in, in turn. */
  landing: readonly number[];
  pressingWeight: boolean;
  pressingCheck: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const t = useT();
  const live = logged + 1;
  const done = logged >= WORKOUT.plan.sets;
  return (
    <div>
      {/* Each glyph a 40 dp box, the guide's tinted disc last. */}
      <div className="flex items-center justify-center gap-[7px] text-ink-400">
        <span className="relative flex h-7 w-7 items-center justify-center">
          <EditIcon size={11} />
          {/* No note yet: the pencil carries a "+". */}
          <span className="absolute top-1 right-1 flex h-[7px] w-[7px] items-center justify-center rounded-full bg-ink-700 text-brand">
            <PlusIcon size={6} strokeWidth={3} />
          </span>
        </span>
        <span className="flex h-7 w-7 items-center justify-center">
          <SwapIcon size={12} />
        </span>
        <span className="flex h-7 w-7 items-center justify-center">
          <SkipIcon size={12} />
        </span>
        <MockIconButton tone="tint">
          <BookIcon size={12} />
        </MockIconButton>
      </div>

      <p className="mt-1.5 text-[8.5px] leading-[11px] text-ink-400">
        {t("tour.mock.train.lastTraining")}
      </p>
      {/* One line that scrolls, through the screen's gutter. */}
      <div className="-mx-3.5 mt-1">
        <MockScrollRow className="px-3.5" stripClassName="gap-1">
          {WORKOUT.lastTraining.map((set, i) => (
            <span
              key={i}
              className="flex min-h-[26px] shrink-0 items-center rounded-[6px] bg-ink-800 px-2 whitespace-nowrap"
            >
              <span className="text-[10px] font-medium text-ink-50 underline decoration-ink-500 decoration-dotted underline-offset-2">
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
        </MockScrollRow>
      </div>

      <div className="mt-2 space-y-1">
        {SET_NUMBERS.map((n) =>
          n <= logged ? (
            <LoggedRow
              key={n}
              n={n}
              kg={loggedKg}
              landing={landing.includes(n)}
              delay={landing.indexOf(n) * LAPSE_STEP_MS}
            />
          ) : n === live ? (
            <LiveRow
              key={n}
              n={n}
              kg={liveKg}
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

      {done && <ExerciseDoneCard landing={landing.length > 0} />}
    </div>
  );
};
