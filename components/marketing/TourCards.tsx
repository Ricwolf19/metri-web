"use client";

import { m } from "motion/react";
import type { ReactNode, RefObject } from "react";

import { MotionPauseButton } from "@/components/marketing/MotionPauseButton";
import type { TourParallax } from "@/components/marketing/tour-scroll";
import { TAB_POP, RISE_STEP_MS } from "@/components/marketing/tour/live";
import { TourStepPoints } from "@/components/marketing/TourStepPoints";
import { TOUR_STEPS } from "@/lib/app-tour";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The tour from `lg` up: the phone stays pinned beside the step cards as
 * they scroll past, and the card at the middle of the viewport is the
 * current step (`useTourStep` reads `cardsRef`'s progress). The dots under
 * the phone say where the tour is.
 */
export const TourCards = ({
  cardsRef,
  active,
  plays,
  phone,
  fx,
}: {
  /** The step cards, whose progress picks the step. */
  cardsRef: RefObject<HTMLOListElement | null>;
  /** The current step's index in `TOUR_STEPS`. */
  active: number;
  /** Whether a step's entrance plays now. */
  plays: (index: number) => boolean;
  /** The phone, framed; this layout sets its width (`--tour-phone-w`). */
  phone: ReactNode;
  fx: TourParallax;
}) => {
  const t = useT();
  return (
    <div className="mt-16 hidden gap-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-20">
      <div className="relative">
        <div
          className="sticky isolate flex flex-col items-center [--phone-h:39rem] [--tour-phone-w:18rem] xl:[--phone-h:43.4rem] xl:[--tour-phone-w:20rem]"
          style={{
            top: "max(5.5rem, calc((100vh - var(--phone-h) - 3.5rem) / 2))",
          }}
        >
          {/* Oversized orb, centred on the phone, so the glow fades out on
              every side instead of ending on the edge of a box. */}
          <m.div
            aria-hidden
            style={fx.glow}
            className="glow-orb pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[150%] w-[200%] -translate-x-1/2 -translate-y-1/2"
          />
          <m.div style={fx.phone}>{phone}</m.div>
          <div className="mt-6 flex items-center justify-center gap-4">
            <ol className="flex gap-2" aria-hidden>
              {TOUR_STEPS.map((s, i) => (
                <li
                  key={s.id}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === active ? "w-8 bg-brand" : "w-1.5 bg-ink-600",
                  )}
                />
              ))}
            </ol>
            {/* The screens move on their own: the site's shared pause
                (WCAG 2.2.2). */}
            <MotionPauseButton />
          </div>
        </div>
      </div>

      {/* Equal rows (`auto-rows-fr`), so each card is one equal stretch of
          the progress that picks the step. */}
      <ol ref={cardsRef} className="grid auto-rows-fr gap-6">
        {TOUR_STEPS.map((s, i) => {
          const Icon = s.icon;
          const current = i === active;
          return (
            <li
              key={s.id}
              className={cn(
                "min-h-[60vh] scroll-mt-28 rounded-card border p-8 transition-colors duration-300",
                current
                  ? "border-brand/30 bg-ink-800"
                  : "border-ink-600/50 bg-ink-800/40",
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-field border transition-colors",
                    current
                      ? "border-brand/40 bg-brand/10 text-brand"
                      : "border-ink-600 bg-ink-700 text-ink-300",
                    plays(i) && TAB_POP,
                  )}
                >
                  <Icon size={22} />
                </span>
                <span className="font-mono text-xs tracking-widest text-ink-500 uppercase">
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(TOUR_STEPS.length).padStart(2, "0")}
                  <span aria-hidden className="mx-2 text-ink-600">
                    ·
                  </span>
                  {t(s.labelKey)}
                </span>
              </div>
              <h3 className="mt-5 text-2xl font-bold tracking-tight text-ink-50">
                {t(s.titleKey)}
              </h3>
              <p className="mt-3 text-pretty text-ink-300">{t(s.bodyKey)}</p>
              <TourStepPoints
                keys={s.pointKeys}
                play={plays(i)}
                start={2 * RISE_STEP_MS}
                className="mt-6"
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
};
