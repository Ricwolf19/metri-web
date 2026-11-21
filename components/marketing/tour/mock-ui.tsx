import type { ComponentType, CSSProperties, ReactNode } from "react";

import type { IconProps } from "@/components/icons";
import { cn } from "@/lib/utils";

/**
 * The mobile app's UI primitives, drawn small for the phone mocks. The app is
 * laid out in dp on a ~360 dp wide screen; a 17rem phone has a 256 px screen,
 * so the mocks draw at about 0.7 px per dp:
 *
 * | app                         | mock            |
 * | --------------------------- | --------------- |
 * | text-2xl / base / sm / xs   | 17 / 11 / 10 / 8.5 px |
 * | text-[10px] (letters, tabs) | 7 px            |
 * | p-5 / p-4 / gap-3           | p-3.5 / p-3 / gap-2 |
 * | rounded-card / rounded-field| 7 px / 6 px     |
 * | icon 20 / 18 dp             | 14 / 13 px      |
 *
 * Type follows the app, not the site: values are Geist bold (the app's
 * `Stat`), mono is kept for its kickers, stat labels and weekday letters.
 * Everything here is static markup; motion comes from the screen's beat
 * (`live.tsx`).
 */

/** The app's edge fade on a strip that scrolls sideways (`ScrollRow`), as a
 * `maskImage`: only the mask's alpha counts, so the colour is just "opaque". */
export const FADE_X =
  "linear-gradient(to right, transparent, black 12px, black calc(100% - 12px), transparent)";

const CARD_TONE = {
  /** `Card`: the raised surface. */
  raised: "border-ink-600 bg-ink-800 p-3.5",
  /** Strips and tiles (`bg-ink-850 border-ink-700`). */
  sunken: "border-ink-700 bg-ink-850 p-3",
  /** Highlighted: promos, today's split, the rest bar. */
  brand: "border-brand/30 bg-brand/10 p-3",
} as const;

/** A card. `tone` picks the app's surface; pass padding overrides in `className`. */
export const MockCard = ({
  tone = "raised",
  className,
  children,
}: {
  tone?: keyof typeof CARD_TONE;
  className?: string;
  children: ReactNode;
}) => (
  <div className={cn("rounded-[7px] border", CARD_TONE[tone], className)}>
    {children}
  </div>
);

/** A kicker: mono, uppercase, wide tracking; `brand` for TODAY / ENERGY. A
 * size override in `className` must restate the line height (`cn` drops a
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

/** The app's `adjustsFontSizeToFit` on a stat label, down to 75 %: three to a
 * row, "PROMEDIO SEMANAL" shrinks to read whole where "WEEK AVERAGE" keeps the
 * full 8 px. */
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
  <div className={cn("min-w-0 flex-1", className)}>
    <MockLabel
      className="truncate"
      style={fit ? { fontSize: fitFontSize(label) } : undefined}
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

/** The app's `SectionLabel`: the mono kicker over a section's card, with an
 * optional control on its own line (Metrics' Customize). */
export const MockSection = ({
  label,
  right,
}: {
  label: string;
  right?: ReactNode;
}) => (
  <div className="mb-1.5 flex items-center gap-2">
    <MockLabel className="min-w-0 truncate">{label}</MockLabel>
    {right && <span className="ml-auto shrink-0">{right}</span>}
  </div>
);

/** The 44 dp rounded icon box that leads a promo or a list row (Home's widget
 * promo, Metrics' Progress photos, Explore's knowledge check): `soft` is the
 * lime-tinted box, `solid` the filled one. */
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
 * The app's `GridTile` (Home quick actions, Explore): icon box on top, a
 * two-line title. Tools get a lime-tinted icon, guides (`doc`) a grey one.
 * `pressed` draws the tap: the 0.985 press scale, the ripple's tint and the
 * finger (`MockTap`).
 */
export const MockTile = ({
  icon: Icon,
  title,
  doc = false,
  pressed = false,
  className,
}: {
  icon: ComponentType<IconProps>;
  title: string;
  doc?: boolean;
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
    <span
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-[6px]",
        doc ? "bg-ink-800 text-ink-300" : "bg-brand/15 text-brand",
      )}
    >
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
      "flex min-h-[31px] w-full items-center justify-center gap-1 rounded-[6px] px-2.5 text-center text-[10px] font-semibold",
      BUTTON_VARIANT[variant],
      className,
    )}
  >
    {children}
  </span>
);
