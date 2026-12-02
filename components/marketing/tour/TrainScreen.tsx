"use client";

import { CheckIcon, MinusIcon, PlusIcon, XIcon } from "@/components/icons";
import { ControlBar } from "@/components/marketing/tour/ControlBar";
import { DEMO } from "@/components/marketing/tour/demo";
import { Rise, useBeat } from "@/components/marketing/tour/live";
import { LoadSheet } from "@/components/marketing/tour/LoadSheet";
import {
  FADE_X,
  MockIconButton,
  MockLabel,
  MockSegmented,
} from "@/components/marketing/tour/mock-ui";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { RestTimer } from "@/components/marketing/tour/RestTimer";
import { WorkoutCard } from "@/components/marketing/tour/WorkoutCard";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Train's loop, the live workout ("Follow a program, log every set"), 7.5 s
 * in all (the download phone's dwell per tab):
 * 0. Set 1 of the bench press is up: 70 kg (25 kg a side) × 10. The seam, so
 *    everything snaps here.
 * 1. A tap on the weight field, which opens the load sheet, never a keyboard.
 * 2. The sheet rises: the 20 kg bar, a 25 on each side, 70 kg.
 * 3. A tap on the 2.5 plate: it turns lime with its count, the bar takes
 *    it on both sides and the total rolls to 75.
 * 4. A tap on Apply; 5. the sheet goes, the field reads 75 and the row
 *    spells out "25 + 2.5 kg" a side.
 * 6. A tap on the set's lime check.
 * 7. Logged: its ✓ disc lands, set 2 comes up at 75, 8/29 ticks to 9/29,
 *    the Bench chip turns amber (partly done) and the rest docks above the
 *    ± bar at 3:00.
 * 8. The countdown ticks to 2:59. The still frame.
 * 9. Time-lapse to 0:01; 10. rest over: the clock's zone says "Rest over",
 *    the "−" dims and Ready takes Skip's place.
 */
const BEATS = [500, 350, 900, 800, 450, 700, 350, 1000, 700, 600, 1150];
const STILL = 8;
const WORKOUT = DEMO.workout;
/** Seconds of rest left on each beat; `null` before the set is logged. */
const REST_LEFT = [
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  WORKOUT.restSec,
  WORKOUT.restSec - 1,
  1,
  0,
] as const;

const OPEN_SHEET = 1;
const ADD_PLATE = 3;
const APPLY = 4;
const CHECK = 6;
const LOGGED = 7;

type ChipState = "untouched" | "partial" | "done";

/** The chip strip's tones per state (`SessionChipStrip`): lime done, amber
 * partly done, grey not begun; `focus` is the dotted border of the one in
 * view. */
const CHIP_TONE: Record<
  ChipState,
  { fill: string; border: string; focus: string; text: string }
> = {
  untouched: {
    fill: "bg-ink-800",
    border: "border-ink-700",
    focus: "border-ink-100",
    text: "text-ink-300",
  },
  partial: {
    fill: "bg-amber-400/10",
    border: "border-amber-400/40",
    focus: "border-amber-300",
    text: "text-amber-300",
  },
  done: {
    fill: "bg-brand/15",
    border: "border-brand/40",
    focus: "border-brand",
    text: "text-brand",
  },
};

/** Every state but "not begun" carries a glyph too, so colour is never the
 * only signal: a check, or the dash of a half-done checkbox. */
const CHIP_GLYPH = {
  done: { disc: "bg-brand", Icon: CheckIcon },
  partial: { disc: "bg-amber-300", Icon: MinusIcon },
} as const;

const SessionChip = ({
  label,
  state,
  focused = false,
  landing = false,
  instant = false,
}: {
  label: string;
  state: ChipState;
  focused?: boolean;
  /** The state just changed: its disc draws in. */
  landing?: boolean;
  /** The seam: no transitions. */
  instant?: boolean;
}) => {
  const tone = CHIP_TONE[state];
  const glyph = state === "untouched" ? null : CHIP_GLYPH[state];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center gap-1 rounded-full text-[10px] leading-[13px] whitespace-nowrap",
        tone.fill,
        // The dotted focus border is half a px wider; the padding gives it
        // back, so the strip never shifts.
        focused
          ? cn(
              "border-[1.5px] border-dotted px-[9.5px] py-[5.5px] font-bold",
              tone.focus,
            )
          : cn("border px-2.5 py-1.5 font-semibold", tone.border),
        focused && state === "untouched" ? "text-ink-50" : tone.text,
        !instant && "transition-colors duration-300",
      )}
    >
      {glyph && (
        <span
          className={cn(
            "flex h-[11px] w-[11px] items-center justify-center rounded-full text-brand-contrast",
            glyph.disc,
            landing && "animate-check-in",
          )}
        >
          <glyph.Icon size={8} strokeWidth={3} />
        </span>
      )}
      {label}
    </span>
  );
};

/** The workout screen, Train's best showcase: a nested screen (top bar, no
 * tab bar) with the pinned session strip, the exercise chips, the exercise in
 * view, the load sheet its weight opens, and the docked unit: the rest while
 * one runs, over the ± bar. */
export const TrainScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS, STILL);
  const instant = beat === 0;
  const logged = beat >= LOGGED;
  const left = REST_LEFT[beat];
  const resting = left !== null;
  const elapsed = resting
    ? WORKOUT.loggedAt + WORKOUT.restSec - left
    : WORKOUT.loggedAt - 1;
  const done = WORKOUT.setsBefore + (logged ? 1 : 0);
  const added = beat >= ADD_PLATE;
  const plates = added
    ? [...WORKOUT.sidePlates, WORKOUT.addedPlate]
    : WORKOUT.sidePlates;
  const applied = beat > APPLY;
  const rowPlates = applied ? plates : WORKOUT.sidePlates;
  const kg =
    WORKOUT.barKg + 2 * rowPlates.reduce((sum, plate) => sum + plate, 0);
  const [sitUp, crunch, bench, ...after] = t("tour.mock.train.chips").split(
    ",",
  );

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
              <MockClock seconds={elapsed} trend={1} animated={!instant} />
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
            <MockLabel className="min-w-0 flex-1 truncate text-right text-[8.5px] leading-[11px]">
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
            !resting && "border-t border-ink-700",
          )}
        >
          {/* The rest docks above the bar while one runs. */}
          <div
            className={cn(
              "grid",
              resting ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              !instant &&
                "transition-[grid-template-rows] duration-300 ease-out",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <RestTimer
                left={left ?? WORKOUT.restSec}
                landing={beat === BEATS.length - 1}
                instant={instant}
              />
              <div className="mx-3 h-px bg-ink-800" />
            </div>
          </div>
          <ControlBar />
        </Rise>
      }
      overlay={
        <LoadSheet
          shown={beat > OPEN_SHEET && beat <= APPLY}
          plates={plates}
          tap={beat === ADD_PLATE ? WORKOUT.addedPlate : null}
          applying={beat === APPLY}
          instant={instant}
        />
      }
      instant={instant}
    >
      {/* The chip strip scrolls to keep the one in view centred: two equal
          halves around it, each clipping what runs past the edge. */}
      <Rise order={1} className="mb-2">
        <div className="flex items-center" style={{ maskImage: FADE_X }}>
          <span className="flex min-w-0 flex-1 basis-0 justify-end gap-1.5 overflow-hidden pr-1.5">
            <SessionChip label={sitUp} state="done" />
            <SessionChip label={crunch} state="done" />
          </span>
          <SessionChip
            label={bench}
            state={logged ? "partial" : "untouched"}
            focused
            landing={beat === LOGGED}
            instant={instant}
          />
          <span className="flex min-w-0 flex-1 basis-0 gap-1.5 overflow-hidden pl-1.5">
            {after.map((name) => (
              <SessionChip key={name} label={name} state="untouched" />
            ))}
            <span className="flex shrink-0 items-center gap-1 rounded-full border border-dashed border-brand/50 px-2.5 py-1.5 text-[10px] leading-[13px] font-semibold whitespace-nowrap text-brand">
              <PlusIcon size={10} />
              {t("tour.mock.train.add")}
            </span>
          </span>
        </div>
      </Rise>

      <Rise order={2}>
        {/* Asked once, first: the warm-up was marked done. */}
        <div className="mb-2 flex items-center justify-between px-0.5">
          <span className="text-[8.5px] leading-[11px] text-ink-300">
            {t("tour.mock.train.warmupDone")}
          </span>
          <span className="text-[8.5px] leading-[11px] font-medium text-brand underline">
            {t("tour.mock.train.change")}
          </span>
        </div>
        <WorkoutCard
          live={logged ? 2 : 1}
          kg={kg}
          plates={rowPlates}
          pressingWeight={beat === OPEN_SHEET}
          pressingCheck={beat === CHECK}
          landing={beat === LOGGED}
          instant={instant}
        />
      </Rise>
    </PhoneChrome>
  );
};
