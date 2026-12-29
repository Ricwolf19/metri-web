"use client";

import {
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { MotionPauseButton } from "@/components/marketing/MotionPauseButton";
import { DragCard } from "@/components/marketing/hero/DragCard";
import {
  MuscleCard,
  SetsMeter,
  useLastTrained,
  useSetsFormat,
} from "@/components/marketing/hero/MuscleCard";
import {
  REGION_KEY,
  STATUSES,
  STATUS_BG,
  STATUS_FILL,
  STATUS_KEY,
} from "@/components/marketing/hero/paint";
import { SexTabs } from "@/components/marketing/hero/SexTabs";
import type { HeroFigure, HeroSex, HeroWeek } from "@/lib/body/hero-week";
import { useI18n } from "@/lib/i18n";
import { useMotionPaused, usePrefersReducedMotion } from "@/lib/motion-prefs";
import { WEEKLY_SET_TARGET } from "@/lib/training/muscle-load";
import { muscleHeadKey } from "@/lib/training/muscles";
import { cn } from "@/lib/utils";

/** A day of the replay, and Sunday's longer hold before it loops. */
const DAY_MS = 1300;
const SUNDAY_MS = 3200;
/** The first frame (Sunday, the whole week) holds this long before Monday. */
const FIRST_MS = 1400;
const SUNDAY = 6;
const HINT_MS = 2600;
const SEXES: readonly HeroSex[] = ["male", "female"];
const SEX_KEY = {
  male: "hero.map.male",
  female: "hero.map.female",
} as const;

const noSubscribe = () => () => {};
/** False on the server and the hydrating render, true after. */
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/** Plays while the map is on screen and the tab is visible. */
const useOnScreen = (ref: React.RefObject<HTMLElement | null>) => {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    const sync = () => setOn(seen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref]);
  return on;
};

/**
 * The hero's sample week on the body, front and back: Monday to Sunday plays
 * on its own (`DAY_MS` a day, a hold on Sunday, then again), and the muscles,
 * the sets card and the day marks recolour from each evening's numbers
 * (`heroWeek`, the app's own math). A pointer on a muscle lights it and a card
 * follows the cursor; keyboard focus places the card beside it; below `xl` a
 * tap docks the card under the figure. The two glass cards move by drag
 * (`DragCard`). The server renders Sunday, the full week, which is also what
 * reduced motion and the pause hold. A list carries the same numbers for
 * screen readers. It is the hero's one script: no canvas, WebGL or library.
 *
 * Each loop alternates the app's two figures: after Sunday's hold the other
 * sex cross-fades in and Monday starts on it. The server renders the male one
 * alone; the female paths arrive as a prop and mount, hidden, after
 * hydration. The Male / Female toggle picks one and stops the alternation
 * until reload; reduced motion and the pause never switch on their own, and a
 * muscle under the pointer or focus holds the figure it is on.
 */
export const HeroWeekMap = ({
  week,
  figures,
}: {
  week: HeroWeek;
  figures: Record<HeroSex, HeroFigure>;
}) => {
  const { t } = useI18n();
  const last = useLastTrained();
  const num = useSetsFormat();
  const root = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const float = useRef<HTMLDivElement>(null);

  const reduce = usePrefersReducedMotion();
  const paused = useMotionPaused();
  const onScreen = useOnScreen(root);
  const playing = onScreen && !reduce && !paused;

  const [day, setDay] = useState(SUNDAY);
  const [sex, setSex] = useState<HeroSex>("male");
  const [picked, setPicked] = useState(false);
  /** A muscle under the pointer or focus: the figure stays put. */
  const holding = useRef(false);
  const started = useRef(false);
  useEffect(() => {
    if (!playing) return;
    const wait =
      day === SUNDAY ? (started.current ? SUNDAY_MS : FIRST_MS) : DAY_MS;
    const id = setTimeout(() => {
      // A loop ends: the week replays on the other figure.
      if (day === SUNDAY && started.current && !picked && !holding.current)
        setSex((s) => (s === "male" ? "female" : "male"));
      started.current = true;
      setDay((day + 1) % 7);
    }, wait);
    return () => clearTimeout(id);
  }, [playing, day, picked]);
  // Reduced motion and the pause show the whole week.
  const shown = reduce || paused ? SUNDAY : day;
  const frame = week.days[shown];

  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const active = hovered ?? focused ?? selected;
  useEffect(() => {
    holding.current = Boolean(hovered ?? focused);
  }, [hovered, focused]);

  // The floating card: at the cursor while hovering, else beside the region.
  const anchor = hovered ? null : (focused ?? selected);
  useLayoutEffect(() => {
    const card = float.current;
    const box = root.current?.getBoundingClientRect();
    if (!anchor || !card || !box || !stack.current) return;
    const shapes = stack.current.querySelectorAll(
      `[data-sex="${sex}"] [data-region="${anchor}"]`,
    );
    let right = -Infinity;
    let top = Infinity;
    shapes.forEach((s) => {
      const r = s.getBoundingClientRect();
      right = Math.max(right, r.right);
      top = Math.min(top, r.top);
    });
    place(card, right - box.left, top - box.top, box.width);
  }, [anchor, sex]);

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const card = float.current;
    const box = root.current?.getBoundingClientRect();
    if (e.pointerType === "touch" || !card || !box || !hovered) return;
    place(card, e.clientX - box.left, e.clientY - box.top, box.width);
  };

  // One muscle at a time: a click pins its card (a second click unpins it),
  // and reaching another muscle by pointer or keyboard lets the pin go, so the
  // card never jumps back to a muscle the reader has left.
  const toggle = (slug: string) =>
    setSelected((s) => (s === slug ? null : slug));
  const reach = (slug: string) =>
    setSelected((s) => (s && s !== slug ? null : s));

  // "Drag me", once per page: on the first card a pointer or focus reaches.
  const [hint, setHint] = useState<{ card: string; open: boolean } | null>(
    null,
  );
  const showHint = (card: string) => setHint((h) => h ?? { card, open: true });
  useEffect(() => {
    if (!hint?.open) return;
    const id = setTimeout(
      () => setHint((h) => h && { ...h, open: false }),
      HINT_MS,
    );
    return () => clearTimeout(id);
  }, [hint?.open]);
  const [announce, setAnnounce] = useState("");

  const days = t("hero.map.days").split(",");
  const daysShort = t("hero.map.daysShort").split(",");
  const sunday = week.days[SUNDAY];
  const slugs = Object.keys(REGION_KEY);
  /** One figure, front and back; only the shown one takes focus and pointer. */
  const drawFigure = (s: HeroSex, on: boolean) => {
    const figure = figures[s];
    const firstOfSlug = new Set<number>();
    const seen = new Set<string>();
    figure.regions.forEach((r, i) => {
      if (r.muscle && !seen.has(r.slug)) {
        seen.add(r.slug);
        firstOfSlug.add(i);
      }
    });
    return (
      <div
        key={s}
        data-sex={s}
        inert={!on}
        aria-hidden={on ? undefined : true}
        className={cn(
          "transition-opacity duration-500 ease-out [grid-area:1/1] motion-reduce:transition-none",
          on ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      >
        <svg
          viewBox={figure.viewBox}
          role="group"
          aria-label={t("hero.map.label")}
          data-active={active ? "" : undefined}
          className="group/map block aspect-[1368/1290] h-auto w-full overflow-visible xl:h-(--fig) xl:w-auto"
        >
          {figure.regions.map((r, i) =>
            r.muscle ? (
              <g
                key={`${r.slug}-${i}`}
                data-region={r.slug}
                role="button"
                tabIndex={firstOfSlug.has(i) ? 0 : -1}
                aria-label={t(REGION_KEY[r.slug])}
                aria-pressed={selected === r.slug}
                data-on={active === r.slug ? "" : undefined}
                onPointerEnter={(e) => {
                  if (e.pointerType === "touch") return;
                  setHovered(r.slug);
                  reach(r.slug);
                  const box = root.current?.getBoundingClientRect();
                  if (float.current && box)
                    place(
                      float.current,
                      e.clientX - box.left,
                      e.clientY - box.top,
                      box.width,
                    );
                }}
                onPointerLeave={() => setHovered(null)}
                // Keyboard focus only: a click focuses the muscle too, and
                // that focus would hold its card after the pin is gone.
                onFocus={(e) => {
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  setFocused(r.slug);
                  reach(r.slug);
                }}
                onBlur={() => setFocused(null)}
                onClick={() => toggle(r.slug)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(r.slug);
                  } else if (e.key === "Escape") setSelected(null);
                }}
                className={cn(
                  "cursor-pointer stroke-ink-950/60 [stroke-width:2.5] transition-[fill,opacity,filter] duration-500 outline-none",
                  STATUS_FILL[frame.regions[r.slug]?.status ?? "untrained"],
                  "group-data-active/map:opacity-50 data-on:stroke-ink-50 data-on:[stroke-width:5] data-on:opacity-100! data-on:brightness-125",
                  "focus-visible:stroke-brand focus-visible:[stroke-width:7]",
                )}
              >
                {r.d.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
            ) : (
              <g
                key={`${r.slug}-${i}`}
                aria-hidden
                className="fill-ink-750 stroke-ink-600 [stroke-width:2]"
              >
                {r.d.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
            ),
          )}
        </svg>
      </div>
    );
  };
  const pick = (next: HeroSex) => {
    setPicked(true);
    setSex(next);
  };

  const setsTitle = t("hero.map.setsPer");
  const legendTitle = t("body.view.balance");

  // From xl the map is two columns: the figure, centred in its own, and a
  // rail of the two cards on the right (15rem and a 1rem gap). It reaches
  // into the page margin but keeps 4rem off the screen's edge (a negative
  // right margin, capped at 16rem), so the cards rest clear of the copy, the
  // hands and the edge. The figure's height (`--fig`) is the smaller of the
  // screen's room under the header and strips and the width the rail leaves
  // (the figure is 1.06 times as wide as tall).
  return (
    <div
      ref={root}
      data-motion-paused={paused || reduce ? "true" : undefined}
      onPointerMove={onPointerMove}
      className="@container relative mx-auto w-full max-w-xl xl:-mr-[clamp(0px,(100vw_-_72rem)/2_-_2.5rem,16rem)] xl:grid xl:w-auto xl:max-w-none xl:grid-cols-[minmax(0,1fr)_15rem] xl:items-center xl:gap-x-4 xl:[--fig:clamp(20rem,min(100svh_-_22rem,(100cqi_-_16rem)*0.943),34rem)]"
    >
      <div className="relative mx-auto w-full max-w-[26rem] xl:w-fit xl:max-w-none">
        <div ref={stack} className="grid">
          {SEXES.map((s) =>
            s === sex || hydrated ? drawFigure(s, s === sex) : null,
          )}
        </div>
        <div
          aria-hidden
          className="mt-1 grid grid-cols-2 text-center font-mono text-[10px] tracking-[0.14em] text-ink-400 uppercase xl:max-w-none"
        >
          <span>{t("body.side.front")}</span>
          <span>{t("body.side.back")}</span>
        </div>
        <div className="mt-2 flex justify-center">
          <SexTabs
            value={sex}
            onPick={pick}
            options={SEXES.map((v) => ({ value: v, label: t(SEX_KEY[v]) }))}
            label={t("hero.map.figure")}
          />
        </div>
        {!reduce && <MotionPauseButton className="absolute right-0 bottom-0" />}
      </div>

      {/* The floating card (lg, pointer or focus): decoration, the list below
          carries its numbers. */}
      <div
        ref={float}
        aria-hidden
        data-open={active ? "" : undefined}
        className="pointer-events-none absolute top-0 left-0 z-40 hidden w-60 scale-95 opacity-0 transition-[opacity,scale] duration-150 ease-out data-open:scale-100 data-open:opacity-100 xl:block"
      >
        {active && frame.regions[active] && (
          <MuscleCard slug={active} region={frame.regions[active]} />
        )}
      </div>

      {/* Below xl: the tapped muscle's card docks under the figure. */}
      <div className="mt-4 xl:hidden">
        {selected && frame.regions[selected] ? (
          <MuscleCard slug={selected} region={frame.regions[selected]} />
        ) : (
          <p className="rounded-xl border border-dashed border-ink-600 px-4 py-3 text-center text-base text-ink-300">
            {t("hero.map.tap")}
          </p>
        )}
      </div>

      {/* Below xl, under the figure; from xl, the rail beside it. */}
      <div className="mt-4 grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto] xl:mt-0 xl:grid-cols-1">
        <DragCard
          title={setsTitle}
          hintOpen={hint?.card === "sets" && hint.open}
          onHint={() => showHint("sets")}
          onMoved={setAnnounce}
          className="xl:relative xl:z-20"
        >
          <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 pr-7 font-mono text-[10.5px] font-medium tracking-[0.12em] text-ink-400 uppercase">
            <span>{setsTitle}</span>
            <span className="shrink-0 text-ink-200">
              {t("hero.map.sample")}
            </span>
          </p>
          <ol aria-hidden className="mt-2.5 grid grid-cols-7 gap-0.5">
            {daysShort.map((d, i) => (
              <li
                key={d}
                data-on={i === shown ? "" : undefined}
                className={cn(
                  "relative min-w-0 rounded-md py-1 text-center font-mono text-[10px] font-medium transition-colors duration-300",
                  i === shown
                    ? "bg-brand text-ink-950"
                    : i < shown
                      ? "text-ink-200"
                      : "text-ink-500",
                )}
              >
                {d}
                <span
                  className={cn(
                    "absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full",
                    week.days[i].trained && i <= shown
                      ? "bg-brand"
                      : "bg-transparent",
                  )}
                />
              </li>
            ))}
          </ol>
          <ul className="mt-3.5 grid gap-2">
            {week.bars.map((head) => {
              const h = frame.heads[head];
              return (
                <li
                  key={head}
                  className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_2.25rem] items-center gap-2 text-sm text-ink-200 xl:grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)_2.25rem]"
                >
                  <span className="truncate">{t(muscleHeadKey(head))}</span>
                  <SetsMeter sets={h.sets} status={h.status} />
                  <span className="text-right font-mono text-xs font-semibold text-ink-50">
                    {num(h.sets)}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 flex justify-between gap-2 font-mono text-[10px] tracking-wide text-ink-400">
            <span>
              {t("hero.map.target", {
                min: WEEKLY_SET_TARGET.min,
                max: WEEKLY_SET_TARGET.max,
              })}
            </span>
            <span className="text-ink-200">{days[shown]}</span>
          </p>
        </DragCard>

        <DragCard
          title={legendTitle}
          hintOpen={hint?.card === "legend" && hint.open}
          onHint={() => showHint("legend")}
          onMoved={setAnnounce}
          className="xl:relative xl:z-20"
        >
          <p className="pr-7 font-mono text-[10.5px] font-medium tracking-[0.12em] text-ink-400 uppercase">
            {legendTitle}
          </p>
          <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-1">
            {STATUSES.map((s) => (
              <li
                key={s}
                className="flex items-center gap-2 font-mono text-[11px] whitespace-nowrap text-ink-200"
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-2.5 w-2.5 shrink-0 rounded-[3px]",
                    STATUS_BG[s],
                  )}
                />
                {t(STATUS_KEY[s])}
              </li>
            ))}
          </ul>
        </DragCard>
      </div>

      <p role="status" className="sr-only">
        {announce}
      </p>

      <div className="sr-only">
        <h2>{t("hero.map.list")}</h2>
        <ul>
          {slugs.map((slug) => {
            const r = sunday.regions[slug];
            if (!r) return null;
            return (
              <li key={slug}>
                {t(REGION_KEY[slug])}:{" "}
                {t("body.setsPerWeek", { n: num(r.sets) })},{" "}
                {t(STATUS_KEY[r.status])}, {t("body.view.fatigue")} {r.fatigue}
                %, {t("hero.map.lastTrained")} {last(r.daysSince)}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

/** Puts the floating card beside a point, flipped left near the right edge. */
const place = (card: HTMLElement, x: number, y: number, width: number) => {
  const flip = x > width - card.offsetWidth - 32;
  card.style.translate = flip
    ? `${Math.round(x - card.offsetWidth - 18)}px ${Math.round(y + 18)}px`
    : `${Math.round(x + 18)}px ${Math.round(y + 18)}px`;
};
