"use client";

import { CheckIcon, XIcon } from "@/components/icons";
import { ControlBar } from "@/components/marketing/tour/ControlBar";
import { DEMO } from "@/components/marketing/tour/demo";
import { Rise, useBeat } from "@/components/marketing/tour/live";
import { LoadSheet } from "@/components/marketing/tour/LoadSheet";
import {
  MockIconButton,
  MockLabel,
  MockSegmented,
} from "@/components/marketing/tour/mock-ui";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { RestTimer } from "@/components/marketing/tour/RestTimer";
import {
  type ChipState,
  SessionChipStrip,
} from "@/components/marketing/tour/SessionChipStrip";
import { WorkoutCard } from "@/components/marketing/tour/WorkoutCard";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Train's loop, the live workout ("Follow a program, log every set"), 7.5 s
 * in all (the download phone's dwell per tab):
 * 0. Set 1 of the bench press is up: 65 kg (20 + 2.5 a side) × 10, the ab
 *    rows done (8/29), the Bench chip not begun. The seam, so everything
 *    snaps here.
 * 1. A tap on the weight field, which opens the load sheet, never a keyboard.
 * 2. The sheet rises at its full stop, a screen of its own: the 20 kg bar,
 *    20 + 2.5 a side, 65 kg.
 * 3. A tap on the 2.5 plate: its count goes to 2, the bar takes it on both
 *    sides and the total rolls to 70.
 * 4. A tap on Apply; 5. the sheet goes, the field reads 70 and the row
 *    spells out "20 + 2.5 × 2 kg" a side.
 * 6. A tap on the set's lime check.
 * 7. Logged: its ✓ lands, 8/29 ticks to 9/29, the Bench chip turns amber
 *    (partly done), set 2 comes up at 70 and the rest docks above the ± bar
 *    at 3:00, its clock centred. The still frame: the status bar's 18:42.
 * 8. Time-lapse: sets 2 and 3 land in turn, set 4 comes up, 11/29, and the
 *    rest and the session's clock run on.
 * 9. A tap on set 4's check.
 * 10. The plan is settled: its ✓ lands, 12/29, the Bench chip turns lime,
 *    the ± bar goes (no set left to drive), a new rest starts at 3:00 and
 *    the finish card rises under the sets (its check, the meter filling set
 *    by set) as the page scrolls it into view, as the app does. Nothing
 *    pages on by itself.
 * 11. The rest ticks to 2:59 over the finish card: the frame the download
 *    phone holds.
 */
const BEATS = [450, 300, 850, 750, 400, 600, 300, 750, 600, 300, 1200, 1000];
const STILL = 7;
const WORKOUT = DEMO.workout;

const OPEN_SHEET = 1;
const ADD_PLATE = 3;
const APPLY = 4;
const CHECK = 6;
const LOGGED = 7;
const CHECK_LAST = 9;
const DONE = 10;

/** The bench's sets logged by each beat, and the ones landing on it. */
const LOGGED_SETS = [0, 0, 0, 0, 0, 0, 0, 1, 3, 3, 4, 4] as const;
const LANDING: Record<number, readonly number[]> = {
  [LOGGED]: [1],
  8: [2, 3],
  [DONE]: [4],
};
const NONE: readonly number[] = [];

/** The session's clock: set 1 logged at `loggedAt`, set 3 two gaps later,
 * then the time-lapse lands with `restLeftAfterSet3` of its rest to run. */
const SET3_AT = WORKOUT.loggedAt + 2 * WORKOUT.setGapSec;
const LAPSED = SET3_AT + WORKOUT.restSec - WORKOUT.restLeftAfterSet3;
const ELAPSED = [
  ...Array<number>(LOGGED).fill(WORKOUT.loggedAt - 1),
  WORKOUT.loggedAt,
  LAPSED,
  LAPSED,
  LAPSED + 1,
  LAPSED + 2,
];

/** The rest on each beat: seconds left, and which timer it is (the app
 * re-keys its timer per rest, so a new one starts whole). The time-lapse
 * runs the first one down rather than flashing the two between. */
const REST: ({ left: number; timer: number } | null)[] = [
  ...Array<null>(LOGGED).fill(null),
  { left: WORKOUT.restSec, timer: 1 },
  { left: WORKOUT.restLeftAfterSet3, timer: 1 },
  { left: WORKOUT.restLeftAfterSet3, timer: 1 },
  { left: WORKOUT.restSec, timer: 4 },
  { left: WORKOUT.restSec - 1, timer: 4 },
];

const plateKg = (plates: readonly number[]) =>
  WORKOUT.barKg + 2 * plates.reduce((sum, plate) => sum + plate, 0);
const LOADED = [...WORKOUT.sidePlates, WORKOUT.addedPlate];

/** The workout screen, Train's best showcase: a nested screen (top bar, no
 * tab bar, and no session bar: the app draws that on every screen but the
 * session's own) with the pinned session strip, the exercise chips, the
 * exercise's page with no card around it, the load sheet its weight opens,
 * the finish card that closes it, and the docked unit: the rest while one
 * runs, over the ± bar while a set is open. */
export const TrainScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS, STILL);
  const instant = beat === 0;
  const logged = LOGGED_SETS[beat];
  const rest = REST[beat];
  const openSet = logged < WORKOUT.plan.sets;
  const done = WORKOUT.setsBefore + logged;
  const applied = beat > APPLY;
  const sheetPlates = beat >= ADD_PLATE ? LOADED : WORKOUT.sidePlates;
  const rowPlates = applied ? LOADED : WORKOUT.sidePlates;
  const chipState: ChipState =
    logged === 0
      ? "untouched"
      : logged < WORKOUT.plan.sets
        ? "partial"
        : "done";

  return (
    <PhoneChrome
      bar={{
        title: t("tour.mock.train.split"),
        subtitle: t("tour.mock.train.week", { n: DEMO.program.phaseWeek }),
        actions: (
          <>
            <MockIconButton className="text-red-500">
              <XIcon size={13} />
            </MockIconButton>
            <MockIconButton tone="brand">
              <CheckIcon size={13} strokeWidth={2.4} />
            </MockIconButton>
          </>
        ),
      }}
      pinned={
        // The session strip, pinned while the sets scroll: progress, elapsed
        // · sets, the kg/lb toggle and the exercise's place in the session.
        <Rise order={0} className="shrink-0 px-3.5 pb-2">
          <div className="flex items-center gap-2">
            <span className="h-[3px] flex-1 overflow-hidden rounded-full bg-ink-800">
              <span
                className={cn(
                  "block h-full rounded-full bg-brand",
                  !instant && "transition-[width] duration-500 ease-out",
                )}
                style={{ width: `${(done / WORKOUT.sets) * 100}%` }}
              />
            </span>
            <span className="flex shrink-0 items-center gap-1.5 font-mono text-[8.5px] leading-[11px] font-medium text-ink-300">
              <MockClock
                seconds={ELAPSED[beat]}
                trend={1}
                animated={!instant}
              />
              <span className="text-ink-600">·</span>
              <span className="tabular-nums">
                <MockRoll value={done} animated={!instant} />/{WORKOUT.sets}{" "}
                {t("tour.mock.train.sets")}
              </span>
            </span>
          </div>
          <div className="mt-[7px] flex items-center gap-2">
            <MockSegmented
              size="sm"
              options={["kg", "lb"]}
              value={0}
              className="w-14"
            />
            <MockLabel className="line-clamp-2 min-w-0 flex-1 text-right text-[8.5px] leading-[11px] text-ink-400">
              {t("tour.mock.train.exerciseOf", {
                n: WORKOUT.current,
                total: WORKOUT.exercises,
              })}
            </MockLabel>
          </div>
        </Rise>
      }
      dock={
        <Rise
          order={3}
          className={cn(
            "shrink-0 bg-ink-900 pb-3",
            !rest && "border-t border-ink-700",
          )}
        >
          {/* The rest docks on top while one runs; under it the ± bar while
              a set is open to drive, which leaves at once once none is. */}
          <div
            className={cn(
              "grid",
              rest ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              !instant &&
                "transition-[grid-template-rows] duration-300 ease-out",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <RestTimer
                key={rest?.timer ?? 0}
                left={rest?.left ?? WORKOUT.restSec}
                instant={instant}
              />
              {openSet && <div className="mx-3 h-px bg-ink-800" />}
            </div>
          </div>
          {openSet && <ControlBar />}
        </Rise>
      }
      overlay={
        <LoadSheet
          shown={beat > OPEN_SHEET && beat <= APPLY}
          plates={sheetPlates}
          tap={beat === ADD_PLATE ? WORKOUT.addedPlate : null}
          applying={beat === APPLY}
          instant={instant}
        />
      }
      scroll={beat >= DONE ? { to: "done", align: "end" } : null}
      instant={instant}
    >
      <Rise order={1} className="mb-2">
        <SessionChipStrip
          names={t("tour.mock.train.chips").split(",")}
          focus={WORKOUT.current - 1}
          state={chipState}
          landing={beat === LOGGED || beat === DONE}
          instant={instant}
        />
      </Rise>

      <Rise order={2}>
        {/* Asked once, first: the warm-up was marked done. */}
        <div className="mb-2 flex items-center justify-between px-0.5">
          <span className="text-[8.5px] leading-[11px] text-ink-400">
            {t("tour.mock.train.warmupDone")}
          </span>
          <span className="text-[8.5px] leading-[11px] font-medium text-brand underline">
            {t("tour.mock.train.change")}
          </span>
        </div>
        <WorkoutCard
          logged={logged}
          loggedKg={plateKg(LOADED)}
          liveKg={plateKg(rowPlates)}
          plates={rowPlates}
          landing={LANDING[beat] ?? NONE}
          pressingWeight={beat === OPEN_SHEET}
          pressingCheck={beat === CHECK || beat === CHECK_LAST}
          instant={instant}
        />
      </Rise>
    </PhoneChrome>
  );
};
