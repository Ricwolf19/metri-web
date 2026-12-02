"use client";

import {
  type MotionValue,
  type UseScrollOptions,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * The scroll model behind the landing's app tour (`AppTour`): one progress
 * per layout picks the current step and drives the parallax, at every width.
 */

/** Where the phone layout pins its stage and steps with scroll: motion
 * allowed, script running (without it nothing could ever advance), and a
 * screen tall enough for the tabs, a legible phone and the copy. Anywhere
 * else it keeps the tabbed layout. The `tour-pin` variant in `globals.css`
 * is the same query: keep the two equal. */
export const TOUR_PIN_QUERY =
  "(prefers-reduced-motion: no-preference) and (scripting: enabled) and (min-height: 40rem)";

/** Tailwind's `lg`, where the tour switches to the pinned phone beside the
 * scrolling step cards. */
export const TOUR_WIDE_QUERY = "(min-width: 64rem)";

/** A media query, live. `false` on the server and the first paint, so it
 * only ever steers behaviour; the markup follows the same query in CSS. */
export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => false,
  );
};

export type TourProgress = {
  /** 0 → 1 from the moment the layout enters the viewport to the moment it
   * leaves; the steps run over the middle third. */
  travel: MotionValue<number>;
  /** The step position, 0 → `count`: its floor is the current step. */
  pos: MotionValue<number>;
};

/**
 * Scroll progress over one layout. `edges` are four offsets (motion's
 * `offset` syntax): where the layout enters, starts stepping, stops stepping
 * and leaves. Motion spaces them evenly, so stepping is the middle third.
 * A layout that is `display: none` measures as nothing; its values read 0.
 */
export const useTourProgress = (
  target: RefObject<HTMLElement | null>,
  edges: NonNullable<UseScrollOptions["offset"]>,
  count: number,
): TourProgress => {
  const { scrollYProgress } = useScroll({ target, offset: edges });
  const travel = useTransform(scrollYProgress, (p) =>
    Number.isFinite(p) ? p : 0,
  );
  const pos = useTransform(
    travel,
    (p) => Math.min(1, Math.max(0, 3 * p - 1)) * count,
  );
  return { travel, pos };
};

/** The step a position falls in. */
export const stepAt = (pos: number, count: number): number =>
  Math.min(count - 1, Math.max(0, Math.floor(pos)));

/** What ends a tab's jump early: the reader takes the scroll back. */
const TAKE_OVER = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
/** Quiet that counts as the end of a scroll where `scrollend` is missing
 * (Safari). */
const SETTLE_MS = 150;

/**
 * Smooth-scrolls the window to `top` and calls `onSettle` once: when the
 * scroll ends, or as soon as the reader takes it back (wheel, touch, a press,
 * a key). An event `keeps` accepts is not a take-over (a press on the next
 * tab, whose click starts a jump of its own). Returns a call that ends it
 * early, `onSettle` included.
 */
export const scrollAndSettle = (
  top: number,
  onSettle: () => void,
  keeps: (event: Event) => boolean = () => false,
): (() => void) => {
  let timer = 0;
  let ended = false;
  const done = () => {
    if (ended) return;
    ended = true;
    window.clearTimeout(timer);
    window.removeEventListener("scroll", settle);
    window.removeEventListener("scrollend", done);
    for (const type of TAKE_OVER) window.removeEventListener(type, takeOver);
    onSettle();
  };
  const settle = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(done, SETTLE_MS);
  };
  const takeOver = (event: Event) => {
    if (!keeps(event)) done();
  };
  window.addEventListener("scroll", settle, { passive: true });
  window.addEventListener("scrollend", done);
  for (const type of TAKE_OVER)
    window.addEventListener(type, takeOver, { passive: true });
  settle();
  window.scrollTo({ top, behavior: "smooth" });
  return done;
};

/** How far each layer moves. The phone leads the page (it travels further
 * than the scroll), the glow lags it, so the two read as different depths. */
const PHONE_DRIFT_PX = 36;
const GLOW_DRIFT_PX = 90;
/** Per step the phone swivels one way and back, upright at every screen
 * change, the next step the other way. */
const SWIVEL_DEG = 7;
const LEAN_DEG = 1.2;

/**
 * Scroll-linked transforms for one phone and its glow. Transform only, so it
 * stays on the compositor. `on` is false under the motion pause and reduced
 * motion: every layer then rests at zero. The strength starts at 0, so the
 * server HTML and the first paint carry no transform at all.
 */
export const useTourParallax = ({ travel, pos }: TourProgress, on: boolean) => {
  const strength = useMotionValue(0);
  useEffect(() => {
    strength.set(on ? 1 : 0);
  }, [strength, on]);

  // +0.5 as the layout enters, −0.5 as it leaves.
  const drift = useTransform(() => strength.get() * (0.5 - travel.get()));
  const sway = useTransform(
    () => strength.get() * Math.sin(Math.PI * pos.get()),
  );
  const phoneY = useTransform(drift, (d) => d * 2 * PHONE_DRIFT_PX);
  const rotateY = useTransform(sway, (s) => s * SWIVEL_DEG);
  const rotate = useTransform(sway, (s) => s * -LEAN_DEG);
  const glowY = useTransform(drift, (d) => d * -2 * GLOW_DRIFT_PX);

  return {
    phone: { y: phoneY, rotateY, rotate, transformPerspective: 1400 },
    glow: { y: glowY },
  };
};

export type TourParallax = ReturnType<typeof useTourParallax>;

type TourStepOptions = {
  /** How many steps the tour has. */
  count: number;
  /** The phone layout's progress over its scroll track. */
  narrow: TourProgress;
  /** The desktop layout's progress over its step cards. */
  desk: TourProgress;
  /** `TOUR_WIDE_QUERY` matches: the desktop layout steps. */
  wide: boolean;
  /** `TOUR_PIN_QUERY` matches: the phone layout pins and steps by scroll. */
  pinned: boolean;
  /** The phone layout's scroll track, which a jump scrolls along. */
  track: RefObject<HTMLElement | null>;
  /** The phone layout's tabs: a press on one is a jump, never a take-over. */
  tabs: RefObject<HTMLElement | null>;
};

/**
 * The tour's current step, picked by scroll in whichever layout steps
 * (`narrow` pinned below `lg`, `desk` from it), and `played`, the step whose
 * entrance last played: null until a step changes, so the server render and
 * the first paint carry no entrance at all.
 *
 * `jump(index)` is a tab press. Pinned, it scrolls to the middle of that
 * step's stretch of the track and holds the step meanwhile, so the screens in
 * between don't flash past; the reader taking the scroll back (or the scroll
 * settling) ends the hold, a press on another tab never does. Unpinned, the
 * tab switches the step in place.
 */
export const useTourStep = ({
  count,
  narrow,
  desk,
  wide,
  pinned,
  track,
  tabs,
}: TourStepOptions) => {
  const [index, setIndex] = useState(0);
  const [played, setPlayed] = useState<number | null>(null);

  const current = useRef(0);
  const goTo = useCallback((next: number) => {
    if (next === current.current) return;
    current.current = next;
    setIndex(next);
    setPlayed(next);
  }, []);

  const holding = useRef(false);
  const endJump = useRef<(() => void) | null>(null);

  useMotionValueEvent(narrow.pos, "change", (pos) => {
    if (!wide && pinned && !holding.current) goTo(stepAt(pos, count));
  });
  useMotionValueEvent(desk.pos, "change", (pos) => {
    if (wide) goTo(stepAt(pos, count));
  });

  // A layout that takes over (a resize across `lg`, the OS motion setting)
  // starts from wherever the page already is.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (wide) goTo(stepAt(desk.pos.get(), count));
      else if (pinned) goTo(stepAt(narrow.pos.get(), count));
    });
    return () => cancelAnimationFrame(id);
  }, [wide, pinned, goTo, desk.pos, narrow.pos, count]);

  useEffect(() => () => endJump.current?.(), []);

  const jump = (next: number) => {
    const el = track.current;
    endJump.current?.();
    goTo(next);
    if (!pinned || wide || !el) return;
    // The middle of the step's stretch of scroll. The stepping third of
    // `narrow` runs from the track's top at the viewport's top to its bottom
    // at the viewport's bottom.
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - document.documentElement.clientHeight;
    holding.current = true;
    endJump.current = scrollAndSettle(
      top + (span * (next + 0.5)) / count,
      () => {
        holding.current = false;
        endJump.current = null;
        goTo(stepAt(narrow.pos.get(), count));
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

  return { index, played, jump };
};
