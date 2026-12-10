import {
  type ComponentType,
  type CSSProperties,
  Fragment,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";

import {
  ChevronDownIcon,
  ChevronUpIcon,
  HelpIcon,
  type IconProps,
  SearchIcon,
  XIcon,
} from "@/components/icons";
import { EASE_OUT, GLIDE } from "@/components/marketing/tour/live";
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
 * Ink follows the app's text roles (`typography.ts`): titles and values
 * ink-50, a sentence to read ink-200, a lead, hint or label ink-300, a
 * fragment (a unit, a date, a count) ink-400; ink-500 only for what is not
 * there yet (a future day, a pending set) and a chart's axis.
 *
 * Containers follow the app's (its `components/AGENTS.md`, Containers): a card
 * marks off one group on a page that holds several, one level only. Inside a
 * card a sub-group is set apart by a hairline (`MockDivider`, ink-700 on the
 * card's ink-800) or by space, never a second box; a heading's lone companion
 * and a page or sheet with one subject sit on the surface (`MockCard`'s
 * `flat`). A control (a field, a chip, a picker) keeps its outline.
 * Everything here is static markup, but for the scrolling row's measure
 * (`MockScrollRow`); motion comes from the screen's beat (`live.tsx`).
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

/** How deep a row's edge fade reaches in (the app's `FADE_SIZE.row`, 32 dp),
 * as the size `.scroll-fade` (`app/globals.css`) draws it at. */
const ROW_FADE = "[--scroll-fade-size:22px]";
/** Unreached scroll an end ignores before it fades (`ScrollRow`'s 12 dp). */
const ROW_SLACK = 8;

/**
 * The app's `ScrollRow`: one line that scrolls sideways, an end fading only
 * while it still hides content (`.scroll-fade`'s ends, eased in and out), so
 * a row at rest fades its far end alone and one that fits fades none. The
 * clip box's padding (`className`) is the gutter the strip scrolls through, as
 * the app's row bleeds to the screen's edge. `focus` keeps that item in view,
 * centred and clamped to the row's ends (the jump row's lit chip; the strip
 * glides there, `GLIDE`); null rests at the start.
 *
 * Where the strip sits and which end fades are layout, read after the items
 * are laid out and again when the row or its items resize (the phone's width,
 * the font landing), never through state. The server draws the row at rest
 * with its far end faded, the usual case: a row that turns out to fit drops
 * the fade once measured.
 */
export const MockScrollRow = ({
  focus = null,
  instant = false,
  className,
  stripClassName = "gap-1.5",
  children,
}: {
  focus?: number | null;
  /** The seam: the strip snaps instead of gliding. */
  instant?: boolean;
  /** The clip box: its padding. */
  className?: string;
  /** The strip of items: its gap. */
  stripClassName?: string;
  children: ReactNode;
}) => {
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const fades = root.current;
    const view = box.current;
    const row = strip.current;
    if (!fades || !view || !row) return;
    const place = () => {
      const pad = parseFloat(getComputedStyle(view).paddingLeft) || 0;
      const inner = view.clientWidth - 2 * pad;
      const room = Math.max(0, row.offsetWidth - inner);
      const item =
        focus === null ? null : (row.children[focus] as HTMLElement | null);
      const x = item
        ? Math.min(
            room,
            Math.max(0, item.offsetLeft + item.offsetWidth / 2 - inner / 2),
          )
        : 0;
      row.style.transform = x > 0 ? `translateX(${-x}px)` : "";
      fades.toggleAttribute("data-fade-start", x > ROW_SLACK);
      fades.toggleAttribute("data-fade-end", room - x > ROW_SLACK);
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(view);
    resize.observe(row);
    return () => resize.disconnect();
  }, [focus]);

  return (
    <div ref={root} data-fade-end="" className={cn("scroll-fade", ROW_FADE)}>
      <div ref={box} className={cn("overflow-hidden", className)}>
        <div
          ref={strip}
          className={cn(
            "relative flex w-max items-center",
            stripClassName,
            !instant && GLIDE,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const CARD_TONE = {
  /** `Card`: the raised surface. */
  raised: "border border-ink-600 bg-ink-800 p-3.5",
  /** Strips and tiles (`bg-ink-850 border-ink-700`). */
  sunken: "border border-ink-700 bg-ink-850 p-3",
  /** Highlighted: the training up next, the active set. */
  brand: "border border-brand/30 bg-brand/10 p-3",
  /** Late: a reading owed past its day (the due banner), amber, never red. */
  warn: "border border-amber-500/40 bg-amber-500/10 p-3",
  /** No card: the content on the page's surface. A heading's lone companion
   * (one line, one button, one row) and a page or sheet with one subject
   * draw none; the tone keeps the `anchor` and lets a beat compare both. */
  flat: "",
} as const;

/** A card. `tone` picks the app's surface; pass padding overrides in
 * `className`. `anchor` names it as a place the screen can scroll to. Never a
 * card inside a card: inside one, set a sub-group apart with `MockDivider`. */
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
    className={cn("rounded-[7px]", CARD_TONE[tone], className)}
  >
    {children}
  </div>
);

/** The hairline that sets a sub-group or a row apart inside a card (the
 * app's `border-t border-ink-700`): ink-700 on the card's ink-800 fill, so it
 * reads where a second box would only spend room. Space it with `className`
 * (`my-2.5`: the app's 14 dp). */
export const MockDivider = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("h-px bg-ink-700", className)} />
);

/** A kicker or a stat's name (`LABEL_TEXT`): mono, uppercase, wide tracking,
 * ink-300; `brand` for TODAY / IN PROGRESS.
 * A size override in `className` must restate the line height (`cn` drops a
 * `leading-*` that comes before a font size). */
const LABEL_TONE = {
  muted: "text-ink-300",
  brand: "text-brand",
  warn: "text-amber-500",
} as const;

export const MockLabel = ({
  tone = "muted",
  className,
  style,
  children,
}: {
  tone?: "muted" | "brand" | "warn";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) => (
  <p
    className={cn(
      "font-mono text-[8px] leading-[11px] font-medium tracking-wider uppercase",
      LABEL_TONE[tone],
      className,
    )}
    style={style}
  >
    {children}
  </p>
);

/** One character's advance in em, for `fitFont`: JetBrains Mono's 0.6 plus
 * `tracking-wider`'s 0.05 (exact for a `MockLabel`), Geist's, a little over
 * what the long labels measure in both languages (an estimate: a short label
 * never needs it), a bold tabular digit's (the rest's countdown) and a stat
 * value's, Geist bold, a touch over its widest digit. */
export const ADVANCE = {
  mono: 0.65,
  sans: 0.47,
  sansSemibold: 0.56,
  clock: 0.62,
  value: 0.66,
} as const;

/** The box `fitFont` measures against (container units): put it on an
 * element as wide as the label, whose width never depends on its text. */
export const FIT_BOX = "[container-type:inline-size]";

/**
 * The app's `adjustsFontSizeToFit` in CSS, as a `fontSize`: `size` px where
 * the text fits its `FIT_BOX`, smaller where it would clip (a long Spanish
 * label, the download page's 16rem phone). The text's width is its length
 * times `advance` em, so it costs no script and no layout read; keep
 * `truncate` as the fallback. `inset` is what else shares the box (a pill's
 * padding and glyph), in px.
 */
export const fitFont = (
  text: string,
  size: number,
  advance: number,
  inset = 0,
) =>
  `min(${size}px, calc((100cqw - ${inset}px) / ${(text.length * advance).toFixed(2)}))`;

/** A bar's fill as a CSS width: its share of `target`, never past full. */
export const fillWidth = (value: number, target: number) =>
  `${Math.min(1, value / target) * 100}%`;

/** `fitFont` with the app's floor (`minimumFontScale`): past it the text
 * truncates, as the app's does. */
const fitFloor = (
  text: string,
  size: number,
  advance: number,
  floor: number,
  inset = 0,
) => `max(${size * floor}px, ${fitFont(text, size, advance, inset)})`;

/** The app's `Stat`: a kicker over a bold value and a small unit, sharing a
 * `MockStatRow` with its siblings, two or three to a row. Each keeps to one
 * line, as the app's: the label shrinks to its column (down to 75 %), a
 * plain value too before it would clip (70 %), and the unit never shrinks.
 * `value` may be a node (a rolling `MockRoll`), which keeps its size. `fit`
 * off only for a stat in a box with no width of its own. */
export const MockStat = ({
  label,
  value,
  unit,
  fit = true,
  className,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  fit?: boolean;
  className?: string;
}) => {
  const text =
    typeof value === "string" || typeof value === "number"
      ? String(value)
      : null;
  // What shares the value's line: the unit and its 4 px gap.
  const unitWidth = unit ? 4 + unit.length * 10 * ADVANCE.sans : 0;
  return (
    <div className={cn("min-w-0 flex-1", fit && FIT_BOX, className)}>
      <MockLabel
        className="truncate"
        style={
          fit
            ? { fontSize: fitFloor(label, 8, ADVANCE.mono, 0.75, 1) }
            : undefined
        }
      >
        {label}
      </MockLabel>
      <p className="mt-0.5 flex min-w-0 items-baseline">
        <span
          className="text-[17px] leading-[22px] font-bold whitespace-nowrap text-ink-50"
          style={
            fit && text
              ? {
                  fontSize: fitFloor(text, 17, ADVANCE.value, 0.7, unitWidth),
                }
              : undefined
          }
        >
          {value}
        </span>
        {unit && (
          <span className="ml-1 shrink-0 text-[10px] text-ink-400">{unit}</span>
        )}
      </p>
    </div>
  );
};

/** The app's `StatRow`: two or three `MockStat` side by side with the gap
 * between their columns (gap-3, 10.5 dp), so neighbours' names never run into
 * one line. Never four to a row: two rows. */
export const MockStatRow = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => <div className={cn("flex gap-2", className)}>{children}</div>;

/** The "?" after a section's title (the app's `ManualButton`): a ghost glyph
 * that opens the section's manual as a half sheet. */
const MockHelp = () => (
  <span className="-my-1 flex h-[22px] w-[22px] shrink-0 items-center justify-center text-ink-400">
    <HelpIcon size={13} />
  </span>
);

/** The app's `SectionLabel`: a section's title, bold and at full contrast,
 * with the app's `mt-9` (36 dp) of room above it (`className` replaces it,
 * as the app's does), the "?"
 * of its manual right after the title (`info`), an optional control at the
 * line's end and the hint stacked below, in the lead's ink. */
export const MockSection = ({
  label,
  hint,
  info = false,
  right,
  className,
}: {
  label: string;
  hint?: string;
  info?: boolean;
  right?: ReactNode;
  className?: string;
}) => (
  <div className={cn("mb-2", className ?? "mt-6")}>
    <div className="flex items-center gap-1">
      <p className="min-w-0 shrink text-[14px] leading-[19px] font-bold text-ink-50">
        {label}
      </p>
      {info && <MockHelp />}
      {right && <span className="ml-auto shrink-0 pl-1">{right}</span>}
    </div>
    {hint && (
      <p className="mt-0.5 text-[9.5px] leading-[13px] text-ink-300">{hint}</p>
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
  /** Lime-tinted: an add, an exercise's guide. */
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

const TAP_SIZE = {
  md: "-mt-5 -ml-5 h-10 w-10",
  /** On a small control: a + disc, a segment, a chip. */
  sm: "-mt-4 -ml-4 h-8 w-8",
} as const;

/**
 * A finger's tap, for a beat that presses something: a soft disc that grows
 * and fades once (`metri-tap`), so the viewer sees why the UI moved. Mount it
 * inside a `relative` box only on the beat the press happens; centred unless
 * `className` places it.
 */
export const MockTap = ({
  size = "md",
  className,
}: {
  size?: keyof typeof TAP_SIZE;
  className?: string;
}) => (
  <span
    aria-hidden
    className={cn(
      "pointer-events-none absolute top-1/2 left-1/2 animate-[metri-tap_600ms_ease-out_both] rounded-full bg-ink-50/25",
      TAP_SIZE[size],
      className,
    )}
  />
);

/**
 * The app's `SegmentedControl`: a pill group whose chosen option is a light
 * fill with dark text. Every label at one size, never shrunk: the options
 * share the track equally while each fits its share, and one that doesn't
 * takes its label's width (Spanish "Mis alimentos"). `sm` is the compact one
 * that shares a line (the session's kg/lb). `tap` draws a finger on one
 * option.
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
          "relative flex min-w-max flex-1 items-center justify-center rounded-[4px] px-1.5 font-semibold",
          size === "sm"
            ? "py-[3px] text-[8.5px] leading-[11px]"
            : "py-[7px] text-[10px] leading-[13px]",
          i === value ? "bg-ink-50 text-ink-900" : "text-ink-300",
          !instant && "transition-colors duration-200",
        )}
      >
        {label}
        {tap === i && <MockTap size="sm" />}
      </span>
    ))}
  </div>
);

/** The app's `Input` as a search field: the magnifier, then the short
 * placeholder, 16 dp type in a 44 dp box. `focused` draws its lime border
 * (the spotlight's, the keyboard up). */
export const MockSearchField = ({
  placeholder,
  focused = false,
  className,
}: {
  placeholder: string;
  focused?: boolean;
  className?: string;
}) => (
  <span
    className={cn(
      "flex min-h-[32px] items-center rounded-[6px] border bg-ink-900 px-3",
      focused ? "border-brand/60" : "border-ink-500",
      className,
    )}
  >
    <SearchIcon size={13} className="mr-2 shrink-0 text-ink-400" />
    <span className="truncate text-[11px] leading-[14px] text-ink-400">
      {placeholder}
    </span>
  </span>
);

/** One pill of the app's `ChipRow` (and of a tab's jump row): lime while
 * chosen. `chevron` draws the jump row's badge: the lit chip with the ˅ that
 * lists every section (`SectionJump`). */
export const MockChip = ({
  label,
  active,
  chevron = false,
  instant = false,
}: {
  label: string;
  active: boolean;
  chevron?: boolean;
  /** The seam: no transitions. */
  instant?: boolean;
}) => (
  <span
    className={cn(
      "flex shrink-0 items-center gap-0.5 rounded-full border py-[5px] text-[9.5px] leading-[12px] font-semibold whitespace-nowrap",
      chevron ? "pr-2 pl-2.5" : "px-2.5",
      active
        ? "border-brand/40 bg-brand/15 text-brand"
        : "border-ink-700 bg-ink-800 text-ink-300",
      !instant && "transition-colors duration-200",
    )}
  >
    {label}
    {chevron && <ChevronDownIcon size={10} className="shrink-0" />}
  </span>
);

const BUTTON_VARIANT = {
  brand: "bg-brand text-brand-contrast",
  secondary: "border border-ink-600/70 bg-ink-800/90 text-ink-50",
  /** No fill, no border: a quiet way on (copy the day). */
  ghost: "text-ink-200",
  /** The app's `HoldButton` at rest, its default `danger` (end a phase). */
  danger: "border border-red-500/40 bg-red-500/10 text-red-400",
} as const;

/** The app's `Button` (or a `HoldButton`), full width at its `md` height
 * (44 dp). */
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

const SHEET_EASE = `duration-300 ${EASE_OUT}`;

/**
 * The app's `Sheet` over the screen: a scrim, then the sheet rising from the
 * bottom edge (28 dp corners) under its ONE header row, never a grip: the
 * title on the left when it has one, and in the corner the chevron that
 * takes a sheet with room to grow to full height (`resizable`) and the X.
 * A caller that heads its own body (the load sheet) passes no `title`.
 *
 * Any sheet whose content runs past its first stop can grow (the app's
 * default since its sheets grow to full screen): draw it `resizable`. `full`
 * draws it at that full stop, a screen of its own: the whole screen under the
 * status bar, square corners, no hairline, nothing of the screen behind
 * showing, and the chevron turned down (back to the first stop). A sheet the
 * app opens full (`openFull`: the session's weight sheet, when its content
 * cannot fit half the screen) rises there.
 *
 * `shown` slides it up; `instant` drops every transition (the loop's seam).
 * Lay it over the whole screen (`PhoneChrome`'s `overlay`).
 */
export const MockSheet = ({
  shown,
  instant,
  title,
  resizable = false,
  full = false,
  className,
  children,
}: {
  shown: boolean;
  instant: boolean;
  title?: string;
  resizable?: boolean;
  full?: boolean;
  /** The sheet's own box: a fixed height for a sheet that holds a list. */
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={cn(
      // At its full stop the status bar stays the phone's: the sheet is the
      // same ink-900 under it.
      "absolute inset-x-0 bottom-0 z-30 flex flex-col justify-end",
      full ? "top-6" : "top-0",
      !shown && "pointer-events-none",
    )}
  >
    <div
      className={cn(
        "absolute inset-0 bg-ink-950/60",
        !instant && cn("transition-opacity", SHEET_EASE),
        shown ? "opacity-100" : "opacity-0",
      )}
    />
    <div
      className={cn(
        "relative flex flex-col overflow-hidden bg-ink-900",
        full ? "h-full" : "rounded-t-[20px] border-t border-ink-700",
        !instant && cn("transition-transform", SHEET_EASE),
        shown ? "translate-y-0" : "translate-y-full",
        className,
      )}
    >
      <div className="flex shrink-0 items-center gap-2 pt-2 pr-2.5 pb-0.5 pl-3.5">
        <p className="line-clamp-2 min-w-0 flex-1 text-[12.5px] leading-[16px] font-bold text-ink-50">
          {title}
        </p>
        {/* 17.5 dp apart in the app, so a tap never lands on the other. */}
        <span className="flex shrink-0 items-center gap-3">
          {full ? (
            <MockIconButton>
              <ChevronDownIcon size={13} />
            </MockIconButton>
          ) : (
            resizable && (
              <MockIconButton>
                <ChevronUpIcon size={13} />
              </MockIconButton>
            )
          )}
          <MockIconButton>
            <XIcon size={13} />
          </MockIconButton>
        </span>
      </div>
      {children}
    </div>
  </div>
);
