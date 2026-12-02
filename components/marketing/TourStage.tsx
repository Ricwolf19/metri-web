"use client";

import { m } from "motion/react";
import type { CSSProperties, ReactNode, RefObject } from "react";

import { MotionPauseButton } from "@/components/marketing/MotionPauseButton";
import type { TourParallax } from "@/components/marketing/tour-scroll";
import {
  CARD_IN,
  delayStyle,
  RISE_STEP_MS,
} from "@/components/marketing/tour/live";
import { TourStepPoints } from "@/components/marketing/TourStepPoints";
import { Segmented } from "@/components/ui/segmented";
import { TOUR_STEPS, type TourStepId } from "@/lib/app-tour";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Scroll that pins each step of the phone layout. */
const PHONE_STEP = "70svh";

/**
 * The tour on phones and tablets (below `lg`): a stage under the header (the
 * tabs, one phone and the current step's copy) that stays pinned for
 * `PHONE_STEP` of scroll per step, the step changing as the reader scrolls
 * on. A tab jumps there by scrolling (`useTourStep`), so the scroll stays the
 * one source of the step. The stage is in CSS (`tour-pin` in globals.css):
 * where it can't pin (reduced motion, no script, a short screen) the same
 * markup is the tabbed layout, and the tabs switch the step in place. Every
 * step's copy is stacked in one cell, so the stage is as tall as the longest
 * and nothing moves when a step changes; the hidden ones stay readable to
 * screen readers.
 */
export const TourStage = ({
  trackRef,
  tabsRef,
  active,
  plays,
  onJump,
  phone,
  fx,
}: {
  /** The scroll track the stage pins in; its progress picks the step. */
  trackRef: RefObject<HTMLDivElement | null>;
  tabsRef: RefObject<HTMLDivElement | null>;
  /** The current step's index in `TOUR_STEPS`. */
  active: number;
  /** Whether a step's entrance plays now. */
  plays: (index: number) => boolean;
  onJump: (index: number) => void;
  /** The phone, framed; this layout sets its width (`--tour-phone-w`). */
  phone: ReactNode;
  fx: TourParallax;
}) => {
  const t = useT();
  const options = TOUR_STEPS.map((s) => ({
    value: s.id,
    label: t(s.labelKey),
  }));

  return (
    <div
      ref={trackRef}
      className="mt-10 lg:hidden tour-pin:h-[calc(100svh-4rem+var(--tour-steps)*var(--tour-step))]"
      style={
        {
          "--tour-steps": TOUR_STEPS.length,
          "--tour-step": PHONE_STEP,
        } as CSSProperties
      }
    >
      <div className="tour-pin:sticky tour-pin:top-16 tour-pin:flex tour-pin:h-[calc(100svh-4rem)] tour-pin:flex-col tour-pin:pt-3 tour-pin:pb-5">
        <Segmented
          ref={tabsRef}
          size="sm"
          value={TOUR_STEPS[active].id}
          onValueChange={(id: TourStepId) =>
            onJump(TOUR_STEPS.findIndex((s) => s.id === id))
          }
          options={options}
          aria-label={t("tour.tabsAria")}
          className="mx-auto w-full max-w-xl tour-pin:shrink-0"
        />
        {/* Pinned, the phone takes whatever height the tabs and the copy
            leave and scales down to fit it (`100cqh` over its own height;
            `tan(atan2())` divides two lengths into a number). */}
        <div className="relative isolate mx-auto mt-8 w-full max-w-sm [--tour-phone-w:17rem] sm:[--tour-phone-w:18rem] tour-pin:[container-type:size] tour-pin:mt-4 tour-pin:min-h-0 tour-pin:flex-1">
          <m.div
            aria-hidden
            style={fx.glow}
            className="glow-orb pointer-events-none absolute -inset-x-20 -inset-y-12 -z-10"
          />
          <div className="tour-pin:absolute tour-pin:top-1/2 tour-pin:left-1/2 tour-pin:-translate-1/2 tour-pin:[scale:min(1,tan(atan2(100cqh,var(--tour-phone-w)*19.5/9)),tan(atan2(100cqw,var(--tour-phone-w))))]">
            <m.div style={fx.phone}>{phone}</m.div>
          </div>
          {/* The screens move on their own: the site's shared pause
              (WCAG 2.2.2). Pinned, it sits in the corner beside the phone. */}
          <div className="mt-5 flex justify-center tour-pin:absolute tour-pin:right-0 tour-pin:bottom-0 tour-pin:mt-0">
            <MotionPauseButton />
          </div>
        </div>
        <ol className="mx-auto mt-6 grid w-full max-w-md text-center tour-pin:mt-4 tour-pin:shrink-0">
          {TOUR_STEPS.map((s, i) => {
            const current = i === active;
            const play = plays(i);
            return (
              <li
                key={s.id}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "col-start-1 row-start-1 transition-opacity duration-150",
                  !current && "pointer-events-none opacity-0",
                )}
              >
                <h3
                  className={cn(
                    "text-xl font-bold text-ink-50",
                    play && CARD_IN,
                  )}
                >
                  {t(s.titleKey)}
                </h3>
                <p
                  className={cn(
                    "mt-2 text-pretty text-ink-300",
                    play && CARD_IN,
                  )}
                  style={play ? delayStyle(RISE_STEP_MS) : undefined}
                >
                  {t(s.bodyKey)}
                </p>
                {/* A pinned stage on a phone has room for the phone, the
                    title and the paragraph; the points stay for readers. */}
                <TourStepPoints
                  keys={s.pointKeys}
                  play={play}
                  start={2 * RISE_STEP_MS}
                  className="mx-auto mt-5 w-fit max-w-full text-left tour-pin:[@media(max-height:63rem)]:sr-only"
                />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
