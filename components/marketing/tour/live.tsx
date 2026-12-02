"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useMotionPaused, usePrefersReducedMotion } from "@/lib/motion-prefs";
import { cn } from "@/lib/utils";

/**
 * What makes the phone mocks "living" (the way orca.dev's screens step
 * forward on their own): a phone plays only while it is on screen, motion is
 * not paused (`MotionPauseButton`, WCAG 2.2.2) and reduced motion is not
 * requested. Otherwise every screen holds its still frame, which is also what
 * the server renders, so SSR and the first client render always match.
 *
 * A screen asks for one `useBeat(...)` loop and keys plain CSS (classes,
 * transitions, the keyframes in `globals.css`) off the beat number. No
 * `motion` in here, so the same mock plays on the download page too.
 */

/** Whether the phone around a mock plays (false outside a `LiveProvider`),
 * and whether its loops wrap (`PlayOnce` turns that off). */
type Live = { live: boolean; loop: boolean };

const LiveContext = createContext<Live>({ live: false, loop: true });

/**
 * Makes everything inside one phone live. Wrap the whole phone (frame and
 * controls, next to its `MotionPauseButton`), not one screen, so liveness
 * survives a screen swap: a mock that mounts while live starts at beat 0
 * instead of flashing its still frame. A mock outside any provider holds its
 * still frame.
 */
export const LiveProvider = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const paused = useMotionPaused();
  const reduced = usePrefersReducedMotion();
  const live = onScreen && !paused && !reduced;
  const value = useMemo(() => ({ live, loop: true }), [live]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Any visible pixel counts, so the jump back to beat 0 happens while
    // the phone is still at the edge of the screen. A `display: none` copy
    // (AppTour renders one phone per layout) never intersects.
    const io = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <LiveContext.Provider value={value}>
      <div ref={ref} className={className}>
        {children}
      </div>
    </LiveContext.Provider>
  );
};

/**
 * Inside a `LiveProvider`, makes every mock below play its loop once and then
 * hold its last beat instead of wrapping to beat 0. For a phone that moves on
 * by itself (`LivePhone`): its loops fit the dwell per tab, so the outgoing
 * screen keeps its final frame while the next one fades in over it. Liveness
 * is the provider's, so the still frame (server render, paused, reduced
 * motion, off screen) is unchanged, and going live again replays from beat 0.
 */
export const PlayOnce = ({ children }: { children: ReactNode }) => {
  const { live } = useContext(LiveContext);
  const value = useMemo(() => ({ live, loop: false }), [live]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
};

/**
 * A looping step index for a mock's timeline. `durations[i]` is how long beat
 * `i` lasts, in ms. While the phone is not live it returns `still` (default:
 * the last beat), which must be a complete frame: it is the server render, the
 * reduced-motion and paused view, and what an off-screen phone holds. When the
 * phone goes live the loop starts again from beat 0; the timer is cleared on
 * unmount and whenever the phone stops. Under `PlayOnce` it stops on the last
 * beat instead of wrapping.
 *
 * Beat 0 is the loop's seam (it follows the last beat and the still frame), so
 * a screen snaps to it: drop transitions while `beat === 0` (call it
 * `instant`) and animate only the steps forward.
 */
export const useBeat = (
  durations: readonly number[],
  still: number = durations.length - 1,
): number => {
  const { live, loop } = useContext(LiveContext);
  const count = durations.length;
  const [beat, setBeat] = useState(0);
  // Restart from 0 whenever liveness flips (state adjusted during render,
  // React's pattern for state derived from a changing input).
  const [wasLive, setWasLive] = useState(live);
  if (live !== wasLive) {
    setWasLive(live);
    setBeat(0);
  }

  const ms = durations[beat % count];
  const held = !loop && beat % count === count - 1;
  useEffect(() => {
    if (!live || !count || held) return;
    const timer = window.setTimeout(() => setBeat((b) => (b + 1) % count), ms);
    return () => window.clearTimeout(timer);
  }, [live, held, beat, count, ms]);

  return live && count ? beat % count : still;
};

/*
 * The mocks' motion vocabulary, shared with the tour copy beside them
 * (`TourStage`, `TourCards`), so a timing changes in one place.
 */
/** The app's ease-out, for any transition that settles into place (pair it
 * with a `transition-*` and a `duration-*`). A keyframe animation spells the
 * same curve in its own shorthand (`CARD_IN`). */
export const EASE_OUT = "ease-[cubic-bezier(0.22,1,0.36,1)]";
/** A scroll or slide across the screen (700 ms, on `EASE_OUT`). */
export const GLIDE = `transition-transform duration-700 ${EASE_OUT}`;
/** A bar filling toward its new value, on the same curve. */
export const GROW = `transition-[width] duration-700 ${EASE_OUT}`;
/** The active tab icon's pop (0.92 → 1, 180 ms); also a press landing. */
export const TAB_POP = "animate-[metri-tab-pop_180ms_ease-out]";
/** A card's entrance, the app's `FadeInUp`. */
export const CARD_IN =
  "animate-[metri-card-in_260ms_cubic-bezier(0.22,1,0.36,1)_both]";
/** Delay between two cards' entrances. */
export const RISE_STEP_MS = 70;
/** The card after which the entrance delay stops growing, so a long screen
 * never waits on its last card. */
const RISE_MAX_ORDER = 6;

/** The inline style that starts an element's keyframe animation `ms` late,
 * for a stagger. */
export const delayStyle = (ms: number) => ({ animationDelay: `${ms}ms` });

/**
 * The app's section entrance (`FadeInUp`): each card of a screen fades up a
 * few px in turn when the screen appears on a live phone (a tab switch, the
 * download phone's next tab, the phone scrolling into view). Wrap every
 * top-level card of a screen, `order` counting from the top. While the phone
 * is not live the card just sits there, so the still frame (the server render,
 * paused, reduced motion) is never hidden. The entrance is the card's first
 * movement; its own beat-driven motion comes after.
 */
export const Rise = ({
  order,
  anchor,
  className,
  children,
}: {
  order: number;
  /** Names the card as a place the screen can scroll to (`MockScroll`). */
  anchor?: string;
  className?: string;
  children: ReactNode;
}) => {
  const { live } = useContext(LiveContext);
  return (
    <div
      data-anchor={anchor}
      className={cn(live && CARD_IN, className)}
      style={
        live
          ? delayStyle(Math.min(order, RISE_MAX_ORDER) * RISE_STEP_MS)
          : undefined
      }
    >
      {children}
    </div>
  );
};
