"use client";

import { DEMO, type DemoBalance } from "@/components/marketing/tour/demo";
import { useMockFigure } from "@/components/marketing/tour/figure";
import { cn } from "@/lib/utils";

/** The two views the Metrics loop paints (`MapView`); strength stays off. */
export type MockMapView = "balance" | "fatigue";

/**
 * The map's paint as the app's `muscle-colors.ts` mixes it, in Tailwind's own
 * tones: not trained a bare zinc, below target amber, on target lime, past it
 * red. The outline is zinc-500, ≥ 3:1 on the card.
 */
export const BALANCE_FILL: Record<DemoBalance, string> = {
  untrained: "fill-zinc-700",
  low: "fill-amber-500",
  optimal: "fill-brand",
  high: "fill-red-500",
};

/** The same tones as swatches (the legend, this week's bars). */
export const BALANCE_SWATCH: Record<DemoBalance, string> = {
  untrained: "bg-zinc-700",
  low: "bg-amber-500",
  optimal: "bg-brand",
  high: "bg-red-500",
};

/** Fatigue is one hue ramped by opacity, faintest at 75 % (3:1 on the card). */
const FATIGUE_MIN_TINT = 0.75;

const BALANCE: Partial<Record<string, DemoBalance>> = DEMO.map.balance;
const FATIGUE: Partial<Record<string, number>> = DEMO.map.fatigue;

const paint = (slug: string, view: MockMapView) => {
  if (view === "balance")
    return { fill: BALANCE_FILL[BALANCE[slug] ?? "untrained"] };
  const index = FATIGUE[slug] ?? 0;
  return index > 0
    ? {
        fill: "fill-red-500",
        opacity: FATIGUE_MIN_TINT + index * (1 - FATIGUE_MIN_TINT),
      }
    : { fill: BALANCE_FILL.untrained };
};

/**
 * The body map's figure, front (the app's `BodyMap` on
 * `react-native-body-highlighter`, whose path data the page hands down), each
 * region painted for `view`: a change of view repaints it in place.
 */
export const MuscleMap = ({
  view,
  instant,
  className,
}: {
  view: MockMapView;
  /** The seam: no transitions. */
  instant: boolean;
  className?: string;
}) => {
  const figure = useMockFigure();
  return (
    <svg
      viewBox={figure?.viewBox}
      className={cn("aspect-[1/2] w-auto", className)}
    >
      {figure?.regions.map((region, r) => {
        const { fill, opacity } = paint(region.slug, view);
        return (
          <g
            key={`${region.slug}-${r}`}
            className={cn(
              "stroke-zinc-500 [stroke-width:3]",
              fill,
              !instant && "transition-[fill,fill-opacity] duration-300",
            )}
            style={{ fillOpacity: opacity ?? 1 }}
          >
            {region.d.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
