"use client";

import { CheckIcon, MinusIcon, PlusIcon, XIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { Rise, useBeat } from "@/components/marketing/tour/live";
import { FADE_X, MockLabel } from "@/components/marketing/tour/mock-ui";
import { MockClock } from "@/components/marketing/tour/MockClock";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import {
  PhoneChrome,
  PillAction,
} from "@/components/marketing/tour/PhoneChrome";
import { RestBar } from "@/components/marketing/tour/RestBar";
import { WorkoutCard } from "@/components/marketing/tour/WorkoutCard";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Train's loop, the live workout ("Follow a program, log every set"), 7.4 s
 * in all (the download phone's dwell per tab):
 * 0. Set 1 of the bench press is filled in, 70 kg × 10, effort Hard. The
 *    seam, so everything snaps here.
 * 1. A tap on the set's lime check.
 * 2. Logged: its ✓ disc lands and set 2 lights up; "8/29 sets" ticks to
 *    9/29 and the progress bar grows; the Bench chip turns amber (partly
 *    done); the rest bar rises at 3:00, its ± strip settling onto its seam.
 * 3. The countdown ticks to 2:59. The still frame.
 * 4. Time-lapse: the countdown rolls to 0:03, the elapsed clock with it.
 * 5–6. 0:02, 0:01.
 * 7. Rest over: the border turns solid and the pill fills, "Ready ✓".
 */
const BEATS = [900, 400, 1000, 900, 1000, 600, 600, 2000];
const STILL = 3;
const WORKOUT = DEMO.workout;
/** Seconds of rest left on each beat; `null` before the set is logged. */
const REST_LEFT = [null, null, 180, 179, 3, 2, 1, 0] as const;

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

/** The workout screen, Train's best showcase: the pinned session strip, the
 * exercise chips, the exercise in view and, once a set is logged, the rest
 * bar. A pushed screen, so the tab bar is hidden, as in the app. */
export const TrainScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS, STILL);
  const instant = beat === 0;
  const logged = beat >= 2;
  const left = REST_LEFT[beat];
  const elapsed =
    left === null
      ? WORKOUT.loggedAt - 1
      : WORKOUT.loggedAt + WORKOUT.restSec - left;
  const done = WORKOUT.setsBefore + (logged ? 1 : 0);
  const [sitUp, crunch, bench, ...after] = t("tour.mock.train.chips").split(
    ",",
  );

  return (
    <PhoneChrome
      tab="train"
      pushed={{
        title: t("tour.mock.train.split"),
        subtitle: t("tour.mock.train.week", { n: DEMO.program.phaseWeek }),
        actions: (
          <>
            <PillAction tone="danger">
              <XIcon size={13} />
            </PillAction>
            <PillAction tone="brand">
              <CheckIcon size={13} strokeWidth={2.4} />
            </PillAction>
          </>
        ),
      }}
      overlay={
        <RestBar
          shown={left !== null}
          left={left ?? WORKOUT.restSec}
          landing={beat === 7}
          instant={instant}
        />
      }
    >
      {/* The pinned strip: progress, elapsed · sets, the kg/lb toggle and
          the exercise's place in the session. */}
      <Rise order={0} className="pb-2">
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
          <span className="flex w-14 shrink-0 rounded-[6px] border border-ink-600 bg-ink-800 p-px text-center text-[8.5px] leading-[11px] font-semibold">
            <span className="flex-1 rounded-[4px] bg-ink-50 py-[3px] text-ink-900">
              kg
            </span>
            <span className="flex-1 py-[3px] text-ink-300">lb</span>
          </span>
          <MockLabel className="min-w-0 flex-1 truncate text-right text-[8.5px] leading-[11px]">
            {t("tour.mock.train.exerciseOf", {
              n: WORKOUT.current,
              total: WORKOUT.exercises,
            })}
          </MockLabel>
        </div>
      </Rise>

      {/* The chip strip scrolls to keep the one in view centred: two equal
          halves around it, each clipping what runs past the edge. */}
      <Rise order={1} className="mt-1 mb-2">
        <div className="flex items-center" style={{ maskImage: FADE_X }}>
          <span className="flex min-w-0 flex-1 basis-0 justify-end gap-1.5 overflow-hidden pr-1.5">
            <SessionChip label={sitUp} state="done" />
            <SessionChip label={crunch} state="done" />
          </span>
          <SessionChip
            label={bench}
            state={logged ? "partial" : "untouched"}
            focused
            landing={beat === 2}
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
        <WorkoutCard
          live={logged ? 2 : 1}
          pressing={beat === 1}
          landing={beat === 2}
        />
      </Rise>
    </PhoneChrome>
  );
};
