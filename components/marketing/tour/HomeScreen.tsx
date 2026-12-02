"use client";

import {
  BookIcon,
  CameraIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  PlaySolidIcon,
  PlusIcon,
  XIcon,
} from "@/components/icons";
import { DEMO, type DemoDay } from "@/components/marketing/tour/demo";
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
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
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
 * 0. The top of Home: the afternoon's snacks not logged yet, the strip on
 *    last week. The seam, so everything snaps here.
 * 1. Food today: a tap on Snacks' "+" (in the app, the food search).
 * 2. The snacks land: Snacks reads 380 kcal, the day rolls 1260 → 1640 and
 *    its bar grows.
 * 3. Next training: a press on Continue (the session under way).
 * 4. The content glides down to the calendar, the photos and the carousel.
 * 5. Calendar: the strip glides to this week, today ringed.
 * 6. Photos: the camera blinks its shutter.
 * 7. For you: the carousel moves on to the next guide by itself.
 * 8. Back to the top.
 * 9. A pull at the top: "Release to search" over the title row.
 * 10. Let go: the spotlight rises, the last picks and the quick actions over
 *    its search field.
 * 11. It goes: the still frame, Home at its top, complete on its own.
 */
const BEATS = [400, 400, 800, 550, 700, 700, 450, 850, 700, 500, 1000, 450];

const PULL = 9;
const PALETTE = 10;

/** Index of today in `DEMO.strip` (second week, Monday-first). */
const TODAY = 7 + DEMO.today.weekday;

const FOOD = DEMO.food.items;
const kcal = (...ids: (keyof typeof FOOD)[]) =>
  ids.reduce((sum, id) => sum + FOOD[id].kcal, 0);

/** The diary per meal (`MEALS`, Other included); snacks land on beat 2. */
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

/** The mark under a date, as `WeekStrip`'s `DayMark`: trained a lime dot,
 * other activity a grey dot, rest a grey ring, missed a red cross. */
const DayMark = ({ mark }: { mark: DemoDay }) => (
  <span className="flex h-[7px] w-[7px] items-center justify-center">
    {mark === "trained" || mark === "active" ? (
      <span
        className={cn(
          "h-1 w-1 rounded-full",
          mark === "trained" ? "bg-brand" : "bg-ink-400",
        )}
      />
    ) : mark === "rest" ? (
      <span className="h-[5.5px] w-[5.5px] rounded-full border border-ink-500" />
    ) : mark === "missed" ? (
      <XIcon size={7} strokeWidth={3} className="text-red-500" />
    ) : null}
  </span>
);

/** Home tab, in the app's order (today, in the order a day uses it): the
 * food diary's quick log, the training under way, the calendar, the photos
 * and the carousel. */
export const HomeScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;
  const letters = t("tour.mock.weekdays").split(",");

  const snacked = beat >= 2;
  const eaten = MEALS.reduce(
    (sum, m) => sum + (m.late && !snacked ? 0 : m.kcal),
    0,
  );
  const target = DEMO.phase.kcal;
  const scrolled = beat >= 4 && beat <= 7;
  const onThisWeek = beat >= 5;
  const shutter = beat === 6;
  const page = beat >= 7 ? 1 : 0;

  return (
    <PhoneChrome
      tab="home"
      title={t("tour.tab.home")}
      scroll={scrolled ? { to: "for-you", align: "end" } : null}
      instant={instant}
      overlay={
        <>
          <PullBand shown={beat === PULL} instant={instant} />
          <SpotlightSheet shown={beat === PALETTE} instant={instant} />
        </>
      }
    >
      <Rise order={0}>
        <MockSection
          className="mt-0"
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
          {/* Two to a row; the odd last meal takes the row's whole width. */}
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
                    {beat === 1 && i === SNACKS && <MockTap size="sm" />}
                  </MockIconButton>
                </div>
              );
            })}
          </div>
        </MockCard>
      </Rise>

      <Rise order={1}>
        <MockSection label={t("tour.mock.home.training")} />
        <MockCard tone="brand" className="flex items-center">
          <span className="min-w-0 flex-1 pr-2">
            <MockLabel tone="brand">{t("tour.mock.home.inProgress")}</MockLabel>
            <span className="mt-0.5 block truncate text-[13px] leading-[17px] font-bold text-ink-50">
              {t("tour.mock.train.split")}
            </span>
          </span>
          <span
            className={cn(
              "relative flex min-h-[31px] shrink-0 items-center gap-1 rounded-[6px] bg-brand px-3 text-[10px] font-semibold text-brand-contrast transition-[scale] duration-[110ms] ease-out",
              beat === 3 && "scale-[0.96]",
            )}
          >
            <PlaySolidIcon size={11} />
            {t("tour.mock.home.continue")}
            {beat === 3 && <MockTap />}
          </span>
        </MockCard>
      </Rise>

      <Rise order={2}>
        <MockSection
          label={t("tour.mock.home.calendar")}
          info
          right={
            <MockSectionAction
              label={t("tour.mock.home.month")}
              icon={ChevronDownIcon}
            />
          }
        />
        {/* Seven of the eight weeks' days fit across; the strip opens on the
            current week, so it glides there. */}
        <MockCard tone="sunken" className="overflow-hidden px-2 py-2">
          <div
            className={cn("flex w-[200%]", !instant && GLIDE)}
            style={onThisWeek ? { transform: "translateX(-50%)" } : undefined}
          >
            {DEMO.strip.map((mark, i) => {
              const isToday = i === TODAY;
              const future = i > TODAY;
              return (
                <div
                  key={i}
                  className="flex w-[calc(100%/14)] flex-col items-center gap-[3px]"
                >
                  <span className="font-mono text-[7px] leading-[9px] font-medium text-ink-500 uppercase">
                    {letters[i % 7]}
                  </span>
                  <span
                    className={cn(
                      "flex h-[22px] w-[22px] items-center justify-center rounded-full text-[8.5px]",
                      isToday
                        ? "border border-brand/50 font-semibold text-brand"
                        : future
                          ? "text-ink-500"
                          : "text-ink-300",
                    )}
                  >
                    {DEMO.stripMonday + i}
                  </span>
                  <DayMark mark={mark} />
                </div>
              );
            })}
          </div>
        </MockCard>
      </Rise>

      <Rise order={3}>
        <MockSection label={t("tour.mock.home.photos")} />
        <MockCard className="flex items-center">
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
