"use client";

import {
  type MotionValue,
  type UseScrollOptions,
  useMotionValue,
  useScroll,
  useTransform,
} from "motion/react";
import {
  type RefObject,
  useCallback,
  useEffect,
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

type TourProgress = {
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
