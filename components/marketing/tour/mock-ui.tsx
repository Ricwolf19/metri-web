import {
  type ComponentType,
  type CSSProperties,
  Fragment,
  type ReactNode,
} from "react";

import type { IconProps } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The mobile app's UI primitives, drawn small for the phone mocks. The app is
 * laid out in dp on a ~360 dp wide screen; a 17rem phone has a 256 px screen,
 * so the mocks draw at about 0.7 px per dp (type a touch larger, to stay
 * legible):
 *
 * | app                           | mock                   |
 * | ----------------------------- | ---------------------- |
 * | large title 28 / section 20   | 20 / 14 px             |
 * | text-2xl / base / sm / xs     | 17 / 11 / 10 / 8.5 px  |
 * | text-[10px] (letters, tabs)   | 7 px                   |
 * | p-5 / p-4 / gap-3             | p-3.5 / p-3 / gap-2    |
 * | rounded-card / rounded-field  | 7 px / 6 px            |
 * | h-9 icon button / h-11 target | 22 px / 31 px          |
 * | icon 20 / 18 dp               | 14 / 13 px             |
 *
 * Type follows the app, not the site: values are Geist bold (the app's
 * `Stat`), mono is kept for its kickers, stat labels and weekday letters.
 * Everything here is static markup; motion comes from the screen's beat
 * (`live.tsx`).
 */

/**
 * A translated line with nodes in its slots: `fillSlots("{n} kcal left",
 * { n: <MockRoll … /> })`, so a number can roll inside words in either
 * language's order. Text outside the slots is kept as written.
 */
export const fillSlots = (
  text: string,
  slots: Record<string, ReactNode>,
): ReactNode[] =>
  text
    .split(/(\{\w+\})/)
    .map((part, i) =>
      /^\{\w+\}$/.test(part) ? (
        <Fragment key={i}>{slots[part.slice(1, -1)] ?? part}</Fragment>
      ) : (
        part
      ),
    );

/** The app's edge fade on a strip that scrolls sideways (`ScrollRow`), as a
 * `maskImage`: only the mask's alpha counts, so the colour is just "opaque". */
export const FADE_X =
  "linear-gradient(to right, transparent, black 12px, black calc(100% - 12px), transparent)";

const CARD_TONE = {
  /** `Card`: the raised surface. */
  raised: "border-ink-600 bg-ink-800 p-3.5",
  /** Strips and tiles (`bg-ink-850 border-ink-700`). */
  sunken: "border-ink-700 bg-ink-850 p-3",
  /** Highlighted: the training up next, the active set. */
  brand: "border-brand/30 bg-brand/10 p-3",
} as const;

/** A card. `tone` picks the app's surface; pass padding overrides in
 * `className`. `anchor` names it as a place the screen can scroll to. */
export const MockCard = ({
  tone = "raised",
  anchor,
  className,
  children,
}: {
  tone?: keyof typeof CARD_TONE;
  anchor?: string;
  className?: string;
  children: ReactNode;
}) => (
  <div
    data-anchor={anchor}
    className={cn("rounded-[7px] border", CARD_TONE[tone], className)}
  >
    {children}
  </div>
);

/** A kicker: mono, uppercase, wide tracking; `brand` for TODAY / IN PROGRESS.
 * A size override in `className` must restate the line height (`cn` drops a
 * `leading-*` that comes before a font size). */
export const MockLabel = ({
  tone = "muted",
  className,
  style,
  children,
}: {
  tone?: "muted" | "brand";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) => (
  <p
    className={cn(
      "font-mono text-[8px] leading-[11px] font-medium tracking-wider uppercase",
      tone === "brand" ? "text-brand" : "text-ink-400",
      className,
    )}
    style={style}
  >
    {children}
  </p>
);

/** One character's advance in em, for `fitFont`: JetBrains Mono's 0.6 plus
 * `tracking-wider`'s 0.05 (exact for a `MockLabel`), and Geist's, a little
 * over what the long labels measure in both languages (an estimate: a short
 * label never needs it). */
export const ADVANCE = { mono: 0.65, sans: 0.47, sansSemibold: 0.56 } as const;

/** The box `fitFont` measures against (container units): put it on an
 * element as wide as the label, whose width never depends on its text. */
export const FIT_BOX = "[container-type:inline-size]";

/**
 * The app's `adjustsFontSizeToFit` in CSS, as a `fontSize`: `size` px where
 * the text fits its `FIT_BOX`, smaller where it would clip (a long Spanish
 * label, the download page's 16rem phone). The text's width is its length
 * times `advance` em, so it costs no script and no layout read; keep
 * `truncate` as the fallback.
 */
export const fitFont = (text: string, size: number, advance: number) =>
  `min(${size}px, ${(100 / (text.length * advance)).toFixed(2)}cqw)`;

/** A bar's fill as a CSS width: its share of `target`, never past full. */
export const fillWidth = (value: number, target: number) =>
  `${Math.min(1, value / target) * 100}%`;

/** The app's `adjustsFontSizeToFit` on a stat label, down to 75 %: three to a
 * row, "PROMEDIO SEMANAL" shrinks to read whole where "WEEK AVERAGE" keeps the
 * full 8 px. `fitFont` caps it at the column's width. */
const fitFontSize = (label: string): number =>
  Math.max(6, Math.min(8, 92 / label.length));

/** The app's `Stat`: a kicker over a bold value and a small unit. Flexes to
 * share a row, two or three to a card; `fit` shrinks a long label to its
 * column. `value` may be a node (a rolling `MockRoll`). */
export const MockStat = ({
  label,
  value,
  unit,
  fit = false,
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  fit?: boolean;
  className?: string;
}) => (
  <div className={cn("min-w-0 flex-1", fit && FIT_BOX, className)}>
    <MockLabel
      className="truncate"
      style={
        fit
          ? { fontSize: fitFont(label, fitFontSize(label), ADVANCE.mono) }
          : undefined
      }
    >
      {label}
    </MockLabel>
    <p className="mt-0.5 flex min-w-0 items-baseline">
      <span className="text-[17px] leading-[22px] font-bold whitespace-nowrap text-ink-50">
        {value}
      </span>
      {unit && (
        <span className="ml-1 shrink-0 text-[10px] text-ink-400">{unit}</span>
      )}
    </p>
  </div>
);

/** The app's `SectionLabel`: a section's title, bold and at full contrast,
 * with room above it (`className` replaces it, as the app's does), an
 * optional control on its line and the hint stacked below. */
export const MockSection = ({
  label,
  hint,
  right,
  className,
}: {
  label: string;
  hint?: string;
  right?: ReactNode;
  className?: string;
}) => (
  <div className={cn("mb-2", className ?? "mt-5")}>
    <div className="flex items-center gap-2">
      <p className="min-w-0 shrink text-[14px] leading-[19px] font-bold text-ink-50">
        {label}
      </p>
      {right && <span className="ml-auto shrink-0">{right}</span>}
    </div>
    {hint && (
      <p className="mt-0.5 text-[8.5px] leading-[12px] text-ink-400">{hint}</p>
    )}
  </div>
);

/** A small action on a section's title line (`SectionAction`): a word and a
 * glyph after it. */
export const MockSectionAction = ({
  label,
  icon: Icon,
}: {
  label: string;
  icon: ComponentType<IconProps>;
}) => (
  <span className="flex items-center gap-0.5 text-[8.5px] leading-[11px] font-semibold text-ink-300">
    {label}
    <Icon size={10} className="text-ink-400" />
  </span>
);

/** The 44 dp rounded icon box that leads a row (Photos, Quick answers, the
 * knowledge check): `soft` is the lime-tinted box, `solid` the filled one. */
export const MockIconBox = ({
  tone = "soft",
  className,
  children,
}: {
  tone?: "soft" | "solid";
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-[6px]",
      tone === "solid"
        ? "bg-brand text-brand-contrast"
        : "bg-brand/15 text-brand",
      className,
    )}
  >
    {children}
  </span>
);

const ICON_BUTTON_TONE = {
  neutral: "bg-ink-800 text-ink-300",
  /** The one confirming action. */
  brand: "bg-brand text-brand-contrast",
  /** Lime-tinted: an add, the beta flask, an exercise's guide. */
  tint: "border border-brand/30 bg-brand/10 text-brand",
} as const;

/** The app's `IconButton`: a round disc with one glyph, grey, lime or
 * lime-tinted (`ICON_BUTTON_TONE`). */
export const MockIconButton = ({
  tone = "neutral",
  disabled = false,
  className,
  children,
}: {
  tone?: keyof typeof ICON_BUTTON_TONE;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full",
      ICON_BUTTON_TONE[tone],
      disabled && "opacity-40",
      className,
    )}
  >
    {children}
  </span>
);

/**
 * A finger's tap, for a beat that presses something: a soft disc that grows
 * and fades once (`metri-tap`), so the viewer sees why the UI moved. Mount it
 * inside a `relative` box only on the beat the press happens; centred unless
 * `className` places it.
 */
export const MockTap = ({ className }: { className?: string }) => (
  <span
    aria-hidden
    className={cn(
      "pointer-events-none absolute top-1/2 left-1/2 -mt-5 -ml-5 h-10 w-10 animate-[metri-tap_600ms_ease-out_both] rounded-full bg-ink-50/25",
      className,
    )}
  />
);

/**
 * The app's `SegmentedControl`: a pill group whose chosen option is a light
 * fill with dark text. `sm` is the compact one that shares a line (the
 * session's kg/lb). `tap` draws a finger on one option.
 */
export const MockSegmented = ({
  options,
  value,
  size = "md",
  tap = null,
  instant = false,
  className,
}: {
  options: readonly string[];
  /** Index of the chosen option. */
  value: number;
  size?: "md" | "sm";
  tap?: number | null;
  /** The seam: no transitions. */
  instant?: boolean;
  className?: string;
}) => (
  <div
    className={cn(
      "flex w-full rounded-[6px] border border-ink-600 bg-ink-800",
      size === "sm" ? "p-px" : "p-[3px]",
      className,
    )}
  >
    {options.map((label, i) => (
      <span
        key={label}
        className={cn(
          "relative flex min-w-0 flex-1 items-center justify-center rounded-[4px] px-1 font-semibold",
          size === "sm"
            ? "py-[3px] text-[8.5px] leading-[11px]"
            : "py-[7px] text-[10px] leading-[13px]",
          i === value ? "bg-ink-50 text-ink-900" : "text-ink-300",
          !instant && "transition-colors duration-200",
        )}
      >
        <span className="truncate">{label}</span>
        {tap === i && <MockTap className="-mt-4 -ml-4 h-8 w-8" />}
      </span>
    ))}
  </div>
);

/** One pill of the app's `ChipRow`: lime while chosen. */
export const MockChip = ({
  label,
  active,
  instant = false,
}: {
  label: string;
  active: boolean;
  /** The seam: no transitions. */
  instant?: boolean;
}) => (
  <span
    className={cn(
      "flex shrink-0 items-center rounded-full border px-2.5 py-[5px] text-[9.5px] leading-[12px] font-semibold whitespace-nowrap",
      active
        ? "border-brand/40 bg-brand/15 text-brand"
        : "border-ink-700 bg-ink-800 text-ink-300",
      !instant && "transition-colors duration-200",
    )}
  >
    {label}
  </span>
);

/**
 * The app's `GridTile` (Guides & tools): icon box on top, a two-line title.
 * Tools get a lime-tinted icon. `pressed` draws the tap: the 0.985 press
 * scale, the ripple's tint and the finger (`MockTap`).
 */
export const MockTile = ({
  icon: Icon,
  title,
  pressed = false,
  className,
}: {
  icon: ComponentType<IconProps>;
  title: string;
  pressed?: boolean;
  className?: string;
}) => (
  <div
    className={cn(
      "relative overflow-hidden rounded-[7px] border border-ink-700 p-3 transition-[scale,background-color] duration-[110ms] ease-out",
      pressed ? "scale-[0.985] bg-ink-800" : "bg-ink-850",
      className,
    )}
  >
    <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-brand/15 text-brand">
      <Icon size={14} />
    </span>
    <p className="mt-2 line-clamp-2 min-h-[26px] text-[10px] leading-[13px] font-semibold text-ink-50">
      {title}
    </p>
    {pressed && <MockTap />}
  </div>
);

const BUTTON_VARIANT = {
  brand: "bg-brand text-brand-contrast",
  secondary: "border border-ink-600/70 bg-ink-800/90 text-ink-50",
} as const;

/** The app's `Button`, full width at its `md` height (44 dp). */
export const MockButton = ({
  variant = "secondary",
  className,
  children,
}: {
  variant?: keyof typeof BUTTON_VARIANT;
  className?: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "flex min-h-[31px] w-full min-w-0 items-center justify-center gap-1 rounded-[6px] px-2.5 text-center text-[10px] font-semibold whitespace-nowrap",
      BUTTON_VARIANT[variant],
      className,
    )}
  >
    {children}
  </span>
);
