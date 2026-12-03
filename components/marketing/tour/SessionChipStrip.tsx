"use client";

import { CheckIcon, MinusIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

export type ChipState = "untouched" | "partial" | "done";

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

/** The strip's edge fades (the app's `EdgeFade` on a row, 32 dp): both ends
 * hide chips here, so both fade in full. */
const STRIP_FADE =
  "linear-gradient(to right, transparent, black 22px, black calc(100% - 22px), transparent)";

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

/**
 * The session's navigation (the app's `SessionChipStrip`): one chip per
 * exercise, numbered as the app labels them ("3. Bench", the short name),
 * coloured by where it stands, the one in view in a dotted border. Since the
 * page lost its title, this is the one place the exercise is named. The strip
 * runs edge to edge across the screen's gutter and keeps the chip in view
 * centred: two equal halves around it, each clipping what runs past the
 * edge, which fades. The chips before the one in view are done, the ones
 * after not begun; the "+ Add" chip after the last exercise sits off screen.
 * Reordering is a hold and a drag in the app, which this strip doesn't play.
 */
export const SessionChipStrip = ({
  names,
  focus,
  state,
  landing,
  instant,
}: {
  /** The exercises' short names, in the session's order. */
  names: readonly string[];
  /** The exercise in view, 0-based. */
  focus: number;
  /** Where the exercise in view stands. */
  state: ChipState;
  /** Its state changed on this beat. */
  landing: boolean;
  /** The seam: no transitions. */
  instant: boolean;
}) => {
  const chips = names.map((name, i) => `${i + 1}. ${name}`);
  return (
    <div
      className="-mx-3.5 flex items-center"
      style={{ maskImage: STRIP_FADE }}
    >
      <span className="flex min-w-0 flex-1 basis-0 justify-end gap-1.5 overflow-hidden pr-1.5">
        {chips.slice(0, focus).map((label) => (
          <SessionChip key={label} label={label} state="done" />
        ))}
      </span>
      <SessionChip
        label={chips[focus]}
        state={state}
        focused
        landing={landing}
        instant={instant}
      />
      <span className="flex min-w-0 flex-1 basis-0 gap-1.5 overflow-hidden pl-1.5">
        {chips.slice(focus + 1).map((label) => (
          <SessionChip key={label} label={label} state="untouched" />
        ))}
      </span>
    </div>
  );
};
