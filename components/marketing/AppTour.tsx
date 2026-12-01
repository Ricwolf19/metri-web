"use client";

import Link from "next/link";
import { AnimatePresence, m, useMotionValueEvent } from "motion/react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { ArrowRightIcon } from "@/components/icons";
import { MotionPauseButton } from "@/components/marketing/MotionPauseButton";
import {
  scrollAndSettle,
  stepAt,
  TOUR_PIN_QUERY,
  TOUR_WIDE_QUERY,
  useMediaQuery,
  useTourParallax,
  useTourProgress,
} from "@/components/marketing/tour-scroll";
import {
  CARD_IN,
  delayStyle,
  LiveProvider,
  RISE_STEP_MS,
  TAB_POP,
} from "@/components/marketing/tour/live";
import { TourScreen } from "@/components/marketing/tour/TourScreen";
import { TourStepPoints } from "@/components/marketing/TourStepPoints";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionHeading } from "@/components/shared/Section";
import { buttonVariants } from "@/components/ui/button";
import { DeviceFrame } from "@/components/ui/DeviceFrame";
import { Segmented } from "@/components/ui/segmented";
import { TOUR_STEPS, type TourStepId } from "@/lib/app-tour";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";
import { useMotionPaused, usePrefersReducedMotion } from "@/lib/motion-prefs";
import { appDistribution } from "@/lib/site";
import { cn } from "@/lib/utils";

const SCREEN_EASE = [0.22, 1, 0.36, 1] as const;
const STEPS = TOUR_STEPS.length;
/** Scroll that pins each step of the phone layout. */
const PHONE_STEP = "70svh";

/**
 * Guided tour of the mobile app, tab by tab, stepped by scroll at every width
 * (`tour-scroll.ts`).
 *
 * Phones and tablets: a stage under the header (the tabs, one phone and the
 * current step's copy) stays pinned for `PHONE_STEP` of scroll per step, and
 * the step changes as the reader scrolls on. A tab jumps there by scrolling,
 * so the scroll stays the one source of the step. The stage is in CSS
 * (`tour-pin` in globals.css): where it can't pin (reduced motion, no script,
 * a short screen) the same markup is the tabbed layout, and the tabs switch
 * the step in place. Every step's copy is stacked in one cell, so the stage
 * is as tall as the longest and nothing moves when a step changes; the
 * hidden ones stay readable to screen readers.
 *
 * Desktop: the phone stays pinned while the five step cards scroll past, and
 * the card at the middle of the viewport is the current step.
 *
 * Both phones drift and swivel against the copy and their glow lags behind
 * (`useTourParallax`), unless motion is paused or reduced.
 *
 * A step that becomes the current one enters in the phone mocks' vocabulary
 * (`tour/live.tsx`): the icon box pops like the app's tab icon, the copy and
 * points rise in turn and each check mark draws itself. The classes are only
 * ever added on the client after a step changes, so the server HTML and a
 * step that is not current hold the final state.
 */
export const AppTour = () => {
  const { t, locale } = useI18n();
  const [active, setActive] = useState<TourStepId>("home");
  // The step whose entrance last played: null until a step changes, so the
  // server render (and the first paint) carries no entrance at all. The
  // motion pause and reduced motion skip it too, stagger included.
  const [played, setPlayed] = useState<TourStepId | null>(null);
  const paused = useMotionPaused();
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery(TOUR_WIDE_QUERY);
  const pinned = useMediaQuery(TOUR_PIN_QUERY);
  const plays = (id: TourStepId) => played === id && !paused && !reduced;

  const current = useRef(0);
  const goTo = useCallback((index: number) => {
    if (index === current.current) return;
    current.current = index;
    const { id } = TOUR_STEPS[index];
    setActive(id);
    setPlayed(id);
  }, []);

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

  // A tab's jump holds its step while the page scrolls there, so the screens
  // in between don't flash past.
  const holding = useRef(false);
  const endJump = useRef<(() => void) | null>(null);

  useMotionValueEvent(narrow.pos, "change", (pos) => {
    if (!wide && pinned && !holding.current) goTo(stepAt(pos, STEPS));
  });
  useMotionValueEvent(desk.pos, "change", (pos) => {
    if (wide) goTo(stepAt(pos, STEPS));
  });

  // A layout that takes over (a resize across `lg`, the OS motion setting)
  // starts from wherever the page already is.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (wide) goTo(stepAt(desk.pos.get(), STEPS));
      else if (pinned) goTo(stepAt(narrow.pos.get(), STEPS));
    });
    return () => cancelAnimationFrame(id);
  }, [wide, pinned, goTo, desk.pos, narrow.pos]);

  useEffect(() => () => endJump.current?.(), []);

  const jump = (id: TourStepId) => {
    const index = TOUR_STEPS.findIndex((s) => s.id === id);
    const el = track.current;
    endJump.current?.();
    goTo(index);
    if (!pinned || wide || !el) return;
    // The middle of the step's stretch of scroll. The stepping third of
    // `narrow` runs from the track's top at the viewport's top to its bottom
    // at the viewport's bottom.
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - document.documentElement.clientHeight;
    holding.current = true;
    endJump.current = scrollAndSettle(
      top + (span * (index + 0.5)) / STEPS,
      () => {
        holding.current = false;
        endJump.current = null;
        goTo(stepAt(narrow.pos.get(), STEPS));
      },
      // A press on another tab is that tab's jump, not a take-over: ending
      // the hold on its pointerdown would flash the step the scroll is
      // passing until its click lands. A wheel is a take-over anywhere.
      (e) =>
        e.type !== "wheel" &&
        e.target instanceof Node &&
        !!tabs.current?.contains(e.target),
    );
  };

  const step = TOUR_STEPS.find((s) => s.id === active) ?? TOUR_STEPS[0];
  const tabOptions = TOUR_STEPS.map((s) => ({
    value: s.id,
    label: t(s.tabKey),
  }));

  // The screens play their own loops (`tour/live.tsx`). The provider sits
  // outside the swap, so a screen that mounts while the phone is live starts
  // its loop at once instead of flashing its still frame first. Each layout
  // sets the frame's width in `--tour-phone-w`.
  const phone = (
    <LiveProvider>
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

      {/* Phones and tablets: the scroll track and its pinned stage (tabs,
          phone, copy). Without `tour-pin` both are plain blocks. */}
      <div
        ref={track}
        className="mt-10 lg:hidden tour-pin:h-[calc(100svh-4rem+var(--tour-steps)*var(--tour-step))]"
        style={
          { "--tour-steps": STEPS, "--tour-step": PHONE_STEP } as CSSProperties
        }
      >
        <div className="tour-pin:sticky tour-pin:top-16 tour-pin:flex tour-pin:h-[calc(100svh-4rem)] tour-pin:flex-col tour-pin:pt-3 tour-pin:pb-5">
          <Segmented
            ref={tabs}
            size="sm"
            value={active}
            onValueChange={jump}
            options={tabOptions}
            aria-label={t("tour.tabsAria")}
            className="mx-auto w-full max-w-xl tour-pin:shrink-0"
          />
          {/* Pinned, the phone takes whatever height the tabs and the copy
              leave and scales down to fit it (`100cqh` over its own height;
              `tan(atan2())` divides two lengths into a number). */}
          <div className="relative isolate mx-auto mt-8 w-full max-w-sm [--tour-phone-w:17rem] sm:[--tour-phone-w:18rem] tour-pin:[container-type:size] tour-pin:mt-4 tour-pin:min-h-0 tour-pin:flex-1">
            <m.div
              aria-hidden
              style={narrowFx.glow}
              className="glow-orb pointer-events-none absolute -inset-x-20 -inset-y-12 -z-10"
            />
            <div className="tour-pin:absolute tour-pin:top-1/2 tour-pin:left-1/2 tour-pin:-translate-1/2 tour-pin:[scale:min(1,tan(atan2(100cqh,var(--tour-phone-w)*19.5/9)),tan(atan2(100cqw,var(--tour-phone-w))))]">
              <m.div style={narrowFx.phone}>{phone}</m.div>
            </div>
            {/* The screens move on their own: the site's shared pause
                (WCAG 2.2.2). Pinned, it sits in the corner beside the phone. */}
            <div className="mt-5 flex justify-center tour-pin:absolute tour-pin:right-0 tour-pin:bottom-0 tour-pin:mt-0">
              <MotionPauseButton />
            </div>
          </div>
          <ol className="mx-auto mt-6 grid w-full max-w-md text-center tour-pin:mt-4 tour-pin:shrink-0">
            {TOUR_STEPS.map((s) => {
              const current = s.id === active;
              const play = plays(s.id);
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

      {/* Desktop: pinned phone, scrolling steps. */}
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
              style={deskFx.glow}
              className="glow-orb pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[150%] w-[200%] -translate-x-1/2 -translate-y-1/2"
            />
            <m.div style={deskFx.phone}>{phone}</m.div>
            <div className="mt-6 flex items-center justify-center gap-4">
              <ol className="flex gap-2" aria-hidden>
                {TOUR_STEPS.map((s) => (
                  <li
                    key={s.id}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-300",
                      s.id === active ? "w-8 bg-brand" : "w-1.5 bg-ink-600",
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
        <ol ref={cards} className="grid auto-rows-fr gap-6">
          {TOUR_STEPS.map((s, i) => {
            const Icon = s.icon;
            const current = s.id === active;
            const play = plays(s.id);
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
                      play && TAB_POP,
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
                    {t(s.tabKey)}
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-bold tracking-tight text-ink-50">
                  {t(s.titleKey)}
                </h3>
                <p className="mt-3 text-pretty text-ink-300">{t(s.bodyKey)}</p>
                <TourStepPoints
                  keys={s.pointKeys}
                  play={play}
                  start={2 * RISE_STEP_MS}
                  className="mt-6"
                />
              </li>
            );
          })}
        </ol>
      </div>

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
