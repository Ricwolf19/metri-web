"use client";

import {
  BookIcon,
  CameraIcon,
  ChevronRightIcon,
  PlaySolidIcon,
  PlusIcon,
} from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import { DueBanner } from "@/components/marketing/tour/DueBanner";
import {
  GLIDE,
  GROW,
  Rise,
  TAB_POP,
  useBeat,
} from "@/components/marketing/tour/live";
import {
  ADVANCE,
  FIT_BOX,
  fillSlots,
  fillWidth,
  fitFont,
  MockCard,
  MockIconBox,
  MockIconButton,
  MockLabel,
  MockSection,
  MockSectionAction,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import {
  type MockScroll,
  PhoneChrome,
} from "@/components/marketing/tour/PhoneChrome";
import {
  PullBand,
  SpotlightSheet,
} from "@/components/marketing/tour/Spotlight";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * Home's loop, 7.5 s in all (the download phone's dwell per tab). Every card
 * first rises in (`Rise`, while beat 0 plays), then gets a beat of its own:
 * 0. The top of Home: today's split to start, the check-in due, the
 *    afternoon's snacks not logged yet. The seam, so everything snaps here.
 * 1. Next training: a press on Start (in the app, the start flow).
 * 2. The due banner: a press on Check in (in the app, the check-in).
 * 3. The content glides until Food today sits whole on screen (the banner
 *    pushes its last row past a small phone's edge).
 * 4. A tap on Snacks' "+" (in the app, the food search).
 * 5. The snacks land: Snacks reads 380 kcal, the day rolls 1260 → 1640 and
 *    its bar grows.
 * 6. The content glides down to your history and the carousel.
 * 7. Your history: the camera blinks its shutter.
 * 8. For you: the carousel moves on to the next guide by itself.
 * 9. Back to the top.
 * 10. A pull at the top: "Release to search" over the title row.
 * 11. Let go: the spotlight rises, the last picks and the quick actions over
 *    its search field.
 * 12. It goes: the still frame, Home at its top, complete on its own.
 */
const BEATS = [400, 500, 500, 650, 400, 750, 700, 450, 800, 650, 450, 900, 350];

const START = 1;
const CHECK_IN = 2;
const FOOD_DOWN = 3;
const SNACK_TAP = 4;
const SNACKED = 5;
const HISTORY_DOWN = 6;
const SHUTTER = 7;
const NEXT_PAGE = 8;
const BACK_UP = 9;
const PULL = 10;
const PALETTE = 11;

/** Where each glide lands: Food today's last row above the bottom edge,
 * then the end of the tab. */
const scrollAt = (beat: number): MockScroll =>
  beat >= BACK_UP
    ? null
    : beat >= HISTORY_DOWN
      ? { to: "for-you", align: "end" }
      : beat >= FOOD_DOWN
        ? { to: "food", align: "end" }
        : null;

const FOOD = DEMO.food.items;
const kcal = (...ids: (keyof typeof FOOD)[]) =>
  ids.reduce((sum, id) => sum + FOOD[id].kcal, 0);

/** The diary per meal (`MEALS`, Other included); snacks land on `SNACKED`. */
const MEALS: { key: TranslationKey; kcal: number; late?: boolean }[] = [
  { key: "tour.mock.nutrition.breakfast", kcal: kcal("oats", "egg") },
  { key: "tour.mock.nutrition.lunch", kcal: kcal("pasta", "chicken") },
  { key: "tour.mock.nutrition.dinner", kcal: 0 },
  {
    key: "tour.mock.nutrition.snacks",
    kcal: kcal("almonds", "granola"),
    late: true,
  },
  { key: "tour.mock.nutrition.other", kcal: 0 },
];
const SNACKS = MEALS.findIndex((m) => m.late);

/** The carousel's pages: the two guides picked for a cut today, then the
 * tip and the knowledge base's promo, which only the dots show. */
const GUIDES: { title: TranslationKey; body: TranslationKey }[] = [
  {
    title: "tour.mock.home.guide1Title",
    body: "tour.mock.home.guide1Body",
  },
  {
    title: "tour.mock.home.guide2Title",
    body: "tour.mock.home.guide2Body",
  },
];
const PAGES = GUIDES.length + 2;

/** Home tab, in the app's order (today, the training first): the next
 * training, the check-in due, the food diary's quick log, the way back into
 * the history (the timeline on the title line, the photos as one bare row)
 * and the carousel under its own heading. The calendar is on Metrics. */
export const HomeScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;

  const snacked = beat >= SNACKED;
  const eaten = MEALS.reduce(
    (sum, m) => sum + (m.late && !snacked ? 0 : m.kcal),
    0,
  );
  const target = DEMO.phase.kcal;
  const shutter = beat === SHUTTER;
  const page = beat >= NEXT_PAGE ? 1 : 0;

  return (
    <PhoneChrome
      tab="home"
      title={t("tour.tab.home")}
      scroll={scrollAt(beat)}
      instant={instant}
      overlay={
        <>
          <PullBand shown={beat === PULL} instant={instant} />
          <SpotlightSheet shown={beat === PALETTE} instant={instant} />
        </>
      }
    >
      <Rise order={0}>
        <MockSection className="mt-0" label={t("tour.mock.home.training")} />
        {/* Today's split, before it starts: the row opens it to read, the
            compact Start runs the Train tab's start flow. */}
        <MockCard tone="brand" className="flex items-center">
          <span className="min-w-0 flex-1 pr-2">
            <MockLabel tone="brand">{t("tour.mock.home.today")}</MockLabel>
            <span className="mt-0.5 block truncate text-[13px] leading-[17px] font-bold text-ink-50">
              {t("tour.mock.train.split")}
            </span>
            <span className="mt-0.5 block text-[8.5px] leading-[11px] text-ink-400">
              {t("tour.mock.home.program", {
                week: DEMO.program.week,
                total: DEMO.program.weeks,
              })}
            </span>
          </span>
          <span
            className={cn(
              "relative flex min-h-[31px] shrink-0 items-center gap-1 rounded-[6px] bg-brand px-3 text-[10px] font-semibold text-brand-contrast transition-[scale] duration-[110ms] ease-out",
              beat === START && "scale-[0.96]",
            )}
          >
            <PlaySolidIcon size={11} />
            {t("tour.mock.home.start")}
            {beat === START && <MockTap />}
          </span>
        </MockCard>
      </Rise>

      <Rise order={1}>
        <DueBanner pressed={beat === CHECK_IN} />
      </Rise>

      <Rise order={2} anchor="food">
        <MockSection
          label={t("tour.mock.home.food")}
          right={
            <MockSectionAction
              label={t("tour.mock.home.diary")}
              icon={ChevronRightIcon}
            />
          }
        />
        <MockCard className="p-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <p className="flex items-baseline whitespace-nowrap">
              <span className="text-[21px] leading-[26px] font-bold text-ink-50">
                <MockRoll value={eaten} animated={!instant} />
              </span>
              <span className="ml-1 text-[10px] text-ink-400">
                / {target} kcal
              </span>
            </p>
            <span className="text-[8.5px] text-ink-400">
              {fillSlots(t("tour.mock.nutrition.left"), {
                n: <MockRoll value={target - eaten} animated={!instant} />,
              })}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700">
            <div
              className={cn("h-full rounded-full bg-brand", !instant && GROW)}
              style={{ width: fillWidth(eaten, target) }}
            />
          </div>
          {/* Two to a row; the odd last meal takes the row's whole width.
              Each is a button (a control keeps its outline). */}
          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {MEALS.map((meal, i) => {
              const logged = meal.kcal > 0 && (!meal.late || snacked);
              const name = t(meal.key);
              return (
                <div
                  key={meal.key}
                  className={cn(
                    "flex min-h-[38px] items-center rounded-[6px] border border-ink-600 bg-ink-850 py-1 pr-1.5 pl-2",
                    i === MEALS.length - 1 && "col-span-2",
                  )}
                >
                  <span className={cn("min-w-0 flex-1", FIT_BOX)}>
                    <span
                      className="block truncate leading-[13px] font-semibold text-ink-50"
                      style={{
                        fontSize: fitFont(name, 9.5, ADVANCE.sansSemibold),
                      }}
                    >
                      {name}
                    </span>
                    <span className="block truncate text-[8.5px] leading-[11px] text-ink-400">
                      {logged ? (
                        <>
                          <MockRoll value={meal.kcal} animated={!instant} />{" "}
                          kcal
                        </>
                      ) : (
                        t("tour.mock.home.mealEmpty")
                      )}
                    </span>
                  </span>
                  <MockIconButton tone="tint" className="relative ml-1 h-5 w-5">
                    <PlusIcon size={10} />
                    {beat === SNACK_TAP && i === SNACKS && (
                      <MockTap size="sm" />
                    )}
                  </MockIconButton>
                </div>
              );
            })}
          </div>
        </MockCard>
      </Rise>

      <Rise order={3}>
        <MockSection
          label={t("tour.mock.home.history")}
          right={
            <MockSectionAction
              label={t("tour.mock.home.timeline")}
              icon={ChevronRightIcon}
            />
          }
        />
        {/* The heading's lone companion: one row on the page, no card. An
            entry only, never a thumbnail (the photos sit behind a lock). */}
        <MockCard tone="flat" className="flex min-h-[31px] items-center">
          <MockIconBox className="relative mr-3 overflow-hidden">
            <CameraIcon size={15} className={cn(shutter && TAB_POP)} />
            {/* The shutter: one white blink over the box. */}
            {shutter && (
              <span className="absolute inset-0 animate-[metri-screen-in_320ms_ease-out_reverse_both] bg-ink-50/70" />
            )}
          </MockIconBox>
          <span className="min-w-0 flex-1 pr-1.5">
            <span className="block truncate text-[11px] leading-[14px] font-semibold text-ink-50">
              {t("tour.mock.progressPhotos")}
            </span>
            <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[13px] text-ink-300">
              {t("tour.mock.home.photosBody")}
            </span>
          </span>
          <ChevronRightIcon size={15} className="shrink-0 text-ink-400" />
        </MockCard>
      </Rise>

      <Rise order={4} anchor="for-you">
        <MockSection label={t("tour.mock.home.forYou")} />
        {/* Each page runs to the screen's edge, so the next one slides in
            from there (the app's `bleed`). */}
        <div className="-mx-3.5 overflow-hidden">
          <div
            className={cn("flex", !instant && GLIDE)}
            style={
              page ? { transform: `translateX(-${page * 100}%)` } : undefined
            }
          >
            {GUIDES.map((guide) => (
              <div key={guide.title} className="w-full shrink-0 px-3.5">
                <MockCard className="flex h-full flex-col">
                  <span className="flex items-center gap-1.5">
                    <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-brand/15 text-brand">
                      <BookIcon size={11} />
                    </span>
                    <MockLabel className="truncate">
                      {t("tour.mock.home.guideKicker")}
                    </MockLabel>
                  </span>
                  <span className="mt-2 text-[11px] leading-[14px] font-semibold text-ink-50">
                    {t(guide.title)}
                  </span>
                  <span className="mt-1 line-clamp-3 text-[10px] leading-[13px] text-ink-300">
                    {t(guide.body)}
                  </span>
                  <span className="mt-auto flex items-center gap-0.5 pt-2 text-[10px] font-semibold text-brand">
                    {t("tour.mock.home.readGuide")}
                    <ChevronRightIcon size={10} />
                  </span>
                </MockCard>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex justify-center gap-1">
          {Array.from({ length: PAGES }, (_, i) => (
            <span
              key={i}
              className={cn(
                "h-1 rounded-full",
                !instant && "transition-[width,background-color] duration-300",
                i === page ? "w-3 bg-brand" : "w-1 bg-ink-600",
              )}
            />
          ))}
        </div>
      </Rise>
    </PhoneChrome>
  );
};
