"use client";

import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { useRef } from "react";

import { ArrowRightIcon } from "@/components/icons";
import {
  TOUR_PIN_QUERY,
  TOUR_WIDE_QUERY,
  useMediaQuery,
  useTourParallax,
  useTourProgress,
  useTourStep,
} from "@/components/marketing/tour-scroll";
import { MockFigureProvider } from "@/components/marketing/tour/figure";
import { LiveProvider } from "@/components/marketing/tour/live";
import { TourScreen } from "@/components/marketing/tour/TourScreen";
import { TourCards } from "@/components/marketing/TourCards";
import { TourStage } from "@/components/marketing/TourStage";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { buttonVariants } from "@/components/ui/button";
import { DeviceFrame } from "@/components/ui/DeviceFrame";
import { TOUR_STEPS } from "@/lib/app-tour";
import type { Figure } from "@/lib/body/figure";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";
import { useMotionPaused, usePrefersReducedMotion } from "@/lib/motion-prefs";
import { appDistribution } from "@/lib/site";

const SCREEN_EASE = [0.22, 1, 0.36, 1] as const;
const STEPS = TOUR_STEPS.length;

/**
 * Guided tour of the mobile app, step by step, stepped by scroll at every
 * width (`tour-scroll.ts`): the stage pinned below `lg` (`TourStage`), the
 * phone pinned beside the step cards from it (`TourCards`). This holds what
 * both share: the scroll progress of each layout, the current step
 * (`useTourStep`) and the phone.
 *
 * Both phones drift and swivel against the copy and their glow lags behind
 * (`useTourParallax`), unless motion is paused or reduced.
 *
 * A step that becomes the current one enters in the phone mocks' vocabulary
 * (`tour/live.tsx`): the icon box pops like the app's tab icon, the copy and
 * points rise in turn and each check mark draws itself. The classes are only
 * ever added on the client after a step changes, so the server HTML and a
 * step that is not current hold the final state.
 *
 * `figure` is the body map's path data for the Metrics mock (`tourFigure`,
 * server-only), handed down rather than bundled.
 */
export const AppTour = ({ figure }: { figure: Figure }) => {
  const { t, locale } = useI18n();
  const paused = useMotionPaused();
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery(TOUR_WIDE_QUERY);
  const pinned = useMediaQuery(TOUR_PIN_QUERY);

  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const cards = useRef<HTMLOListElement>(null);
  const narrow = useTourProgress(
    track,
    ["start end", "start start", "end end", "end start"],
    STEPS,
  );
  const desk = useTourProgress(
    cards,
    ["start end", "start center", "end center", "end start"],
    STEPS,
  );
  const narrowFx = useTourParallax(narrow, pinned && !wide && !paused);
  const deskFx = useTourParallax(desk, wide && !paused && !reduced);
  const { index, played, jump } = useTourStep({
    count: STEPS,
    narrow,
    desk,
    wide,
    pinned,
    track,
    tabs,
  });
  // The motion pause and reduced motion skip the entrance, stagger included.
  const plays = (i: number) => played === i && !paused && !reduced;
  const step = TOUR_STEPS[index];

  // The screens play their own loops (`tour/live.tsx`). The provider sits
  // outside the swap, so a screen that mounts while the phone is live starts
  // its loop at once instead of flashing its still frame first. Each layout
  // sets the frame's width in `--tour-phone-w`.
  const phone = (
    <LiveProvider>
      <MockFigureProvider figure={figure}>
        <DeviceFrame className="w-(--tour-phone-w)">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={step.id}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.01 }}
              transition={{ duration: 0.28, ease: SCREEN_EASE }}
            >
              <TourScreen
                stepId={step.id}
                image={step.image}
                alt={t(step.titleKey)}
              />
            </m.div>
          </AnimatePresence>
        </DeviceFrame>
      </MockFigureProvider>
    </LiveProvider>
  );

  return (
    <Section id="app" className="border-y border-ink-600/40 bg-ink-850">
      <SectionHeading
        eyebrow={
          appDistribution.status === "beta"
            ? t("tour.eyebrowBeta")
            : t("tour.eyebrow")
        }
        title={t("tour.title")}
        highlight={t("tour.highlight")}
        subtitle={t("tour.subtitle")}
      />

      <TourStage
        trackRef={track}
        tabsRef={tabs}
        active={index}
        plays={plays}
        onJump={jump}
        phone={phone}
        fx={narrowFx}
      />

      <TourCards
        cardsRef={cards}
        active={index}
        plays={plays}
        phone={phone}
        fx={deskFx}
      />

      <Reveal className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href={routePath("download", locale)}
          className={buttonVariants({ variant: "brand", size: "lg" })}
        >
          {t("tour.ctaDownload")}
          <ArrowRightIcon size={18} />
        </Link>
        <p className="text-sm text-ink-400">{t("tour.ctaNote")}</p>
      </Reveal>
    </Section>
  );
};
