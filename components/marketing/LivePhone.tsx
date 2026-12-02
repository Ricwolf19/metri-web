"use client";

import { useState } from "react";

import { MotionPauseButton } from "@/components/marketing/MotionPauseButton";
import { MockFigureProvider } from "@/components/marketing/tour/figure";
import {
  LiveProvider,
  PlayOnce,
  useBeat,
} from "@/components/marketing/tour/live";
import { TourScreen } from "@/components/marketing/tour/TourScreen";
import { DeviceFrame } from "@/components/ui/DeviceFrame";
import { TOUR_STEPS, type TourStep, type TourStepId } from "@/lib/app-tour";
import type { Figure } from "@/lib/body/figure";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** How long the phone stays on each tab. Every screen's own loop fits in it
 * and plays once (`PlayOnce`), holding its last beat until the phone moves
 * on. */
const DWELL_MS = 7500;
const DWELL = TOUR_STEPS.map(() => DWELL_MS);

const STEP = Object.fromEntries(TOUR_STEPS.map((s) => [s.id, s])) as Record<
  TourStepId,
  TourStep
>;

/** The screen on top, and the one it is fading in over (until its fade ends). */
type Layers = { top: TourStepId; under: TourStepId | null };

const Cycle = () => {
  const t = useT();
  // Still frame = Home: what the server renders, and where a paused or
  // off-screen phone rests.
  const index = useBeat(DWELL, 0);
  const id = TOUR_STEPS[index].id;

  const [layers, setLayers] = useState<Layers>({ top: id, under: null });
  if (layers.top !== id) setLayers({ top: id, under: layers.top });

  // Keys are the tab ids, so the outgoing screen keeps its state underneath
  // while the new one fades in over it: under `PlayOnce` that is its final
  // frame, never a jump back to its loop's beat 0. Only the screens play
  // once; this tab cycle, above it, keeps going round.
  const stack = layers.under ? [layers.under, layers.top] : [layers.top];

  return (
    <>
      <div role="img" aria-label={t("tour.liveAlt")}>
        <DeviceFrame className="w-[16rem] sm:w-[17rem]">
          <div aria-hidden className="absolute inset-0">
            <PlayOnce>
              {stack.map((stepId) => {
                const step = STEP[stepId];
                const fading = stepId === layers.top && layers.under !== null;
                return (
                  <div
                    key={stepId}
                    className={cn(
                      "absolute inset-0",
                      fading && "animate-[metri-screen-in_600ms_ease-out_both]",
                    )}
                    onAnimationEnd={(e) => {
                      // Only this layer's fade; the screens' own keyframes
                      // (tab pop, taps) bubble up here too.
                      if (fading && e.target === e.currentTarget)
                        setLayers((l) => ({ ...l, under: null }));
                    }}
                  >
                    <TourScreen
                      stepId={step.id}
                      image={step.image}
                      alt={t(step.titleKey)}
                    />
                  </div>
                );
              })}
            </PlayOnce>
          </div>
        </DeviceFrame>
      </div>

      <div className="mt-5 flex items-center justify-center gap-4">
        <ol className="flex gap-1.5" aria-hidden>
          {TOUR_STEPS.map((s) => (
            <li
              key={s.id}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                s.id === id ? "w-6 bg-brand" : "w-1.5 bg-ink-600",
              )}
            />
          ))}
        </ol>
        {/* The phone changes tabs on its own; this stops it (WCAG 2.2.2),
            along with the rest of the site's ambient motion. */}
        <MotionPauseButton />
      </div>
    </>
  );
};

/**
 * The download page's phone: it walks through the tour's screens on its own
 * (the app's four tabs, a workout for Train, then Guides & tools), each
 * living mock playing its loop once (`tour/live.tsx`), with a soft crossfade
 * between them. It plays only while on screen, unpaused and without reduced
 * motion; otherwise it rests on Home's still frame. One image to assistive
 * tech, named once for the whole tour. `figure` is the body map's path data
 * for the Metrics mock (`tourFigure`, server-only), handed down rather than
 * bundled.
 */
export const LivePhone = ({
  figure,
  className,
}: {
  figure: Figure;
  className?: string;
}) => (
  <LiveProvider className={cn("flex flex-col items-center", className)}>
    <MockFigureProvider figure={figure}>
      <Cycle />
    </MockFigureProvider>
  </LiveProvider>
);
