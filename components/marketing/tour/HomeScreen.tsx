"use client";

import {
  BookIcon,
  CameraIcon,
  DumbbellIcon,
  FlameIcon,
  GearIcon,
  SmartphoneIcon,
  XIcon,
} from "@/components/icons";
import { DEMO, type DemoDay } from "@/components/marketing/tour/demo";
import {
  delayStyle,
  GLIDE,
  Rise,
  useBeat,
} from "@/components/marketing/tour/live";
import {
  MockCard,
  MockIconBox,
  MockLabel,
  MockStat,
  MockTap,
  MockTile,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Home's loop, 7.5 s in all (the download phone's dwell per tab). Every card
 * first rises in (`Rise`, while beat 0 plays), then gets a beat of its own:
 * 0. Syncing: the avatar ring is sky, the energy card still shows the reading
 *    from before this morning's weigh-in, the strip sits on last week. The
 *    seam, so everything snaps here.
 * 1. Energy card: the ring turns lime and BMR / TDEE roll to today's numbers.
 * 2. Week strip: it glides to this week, today ringed.
 * 3. Week strip: today's session is done, its lime dot lands.
 * 4. Widget promo: the phone icon lifts with a lime glow and the banner's
 *    edge brightens, as if it were asking.
 * 5. Quick actions: the Customize gear turns a quarter and the four tiles
 *    nudge up in turn.
 * 6. Quick actions: a tap on Progress photos (press scale and a ripple).
 * 7. Settled: the still frame, complete on its own.
 */
const BEATS = [700, 1000, 1200, 1300, 900, 600, 500, 1300];

/** Beat 5's wave across the tiles. */
const TILE_STAGGER_MS = 70;

/** Index of today in `DEMO.strip` (second week, Monday-first). */
const TODAY = 7 + DEMO.today.weekday;

/** The mark under a date, as `WeekStrip`'s `DayMark`: trained a lime dot,
 * other activity a grey dot, rest a grey ring, missed a red cross. */
const DayMark = ({ mark, landing }: { mark: DemoDay; landing: boolean }) => (
  <span className="relative flex h-[7px] w-[7px] items-center justify-center">
    {mark === "trained" || mark === "active" ? (
      <span
        className={cn(
          "h-1 w-1 rounded-full",
          mark === "trained" ? "bg-brand" : "bg-ink-400",
          landing && "animate-check-in",
        )}
      />
    ) : mark === "rest" ? (
      <span className="h-[5.5px] w-[5.5px] rounded-full border border-ink-500" />
    ) : mark === "missed" ? (
      <XIcon size={7} strokeWidth={3} className="text-red-500" />
    ) : null}
    {landing && <MockTap className="-mt-2 -ml-2 h-4 w-4 bg-brand/40" />}
  </span>
);

/** Home tab: energy card, the eight-week strip (two weeks of it in view), the
 * widget promo and the pinned quick actions, in the app's order. */
export const HomeScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;
  const letters = t("tour.mock.weekdays").split(",");

  const synced = beat >= 1;
  const onThisWeek = beat >= 2;
  const todayDone = beat >= 3;
  const asking = beat === 4;
  const customizing = beat >= 5;
  const nudging = beat === 5;
  const pressed = beat === 6;
  const energy = synced ? DEMO.energy : DEMO.energy.before;

  const tiles = [
    {
      icon: CameraIcon,
      title: t("tour.mock.progressPhotos"),
      doc: false,
      tap: true,
    },
    { icon: DumbbellIcon, title: "1RM", doc: false, tap: false },
    {
      icon: BookIcon,
      title: t("tour.mock.guideMeasuring"),
      doc: true,
      tap: false,
    },
    {
      icon: BookIcon,
      title: t("tour.mock.guideOverload"),
      doc: true,
      tap: false,
    },
  ];

  return (
    <PhoneChrome
      tab="home"
      sync={synced ? "synced" : "syncing"}
      instant={instant}
    >
      <Rise order={0}>
        <MockCard>
          <div className="mb-3 flex items-center gap-1.5">
            <FlameIcon size={13} className="shrink-0 text-brand" />
            <MockLabel tone="brand" className="min-w-0 truncate">
              {t("tour.mock.energy")}
            </MockLabel>
          </div>
          <div className="flex gap-2">
            <MockStat
              label={t("tour.mock.bmr")}
              value={<MockRoll value={energy.bmr} animated={!instant} />}
              unit={t("tour.mock.kcalDay")}
            />
            <MockStat
              label={t("tour.mock.tdee")}
              value={<MockRoll value={energy.tdee} animated={!instant} />}
              unit={t("tour.mock.kcalDay")}
            />
          </div>
          <p className="mt-3 text-[8.5px] leading-[11px] text-ink-400">
            {t("tour.mock.energyMeta")}
          </p>
        </MockCard>
      </Rise>

      <Rise order={1} className="mt-3">
        <MockCard tone="sunken" className="overflow-hidden px-2 py-2">
          <div
            className={cn("flex w-[200%]", !instant && GLIDE)}
            style={onThisWeek ? { transform: "translateX(-50%)" } : undefined}
          >
            {DEMO.strip.map((stored, i) => {
              const isToday = i === TODAY;
              const future = i > TODAY;
              const mark = isToday && todayDone ? "trained" : stored;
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
                  <DayMark mark={mark} landing={isToday && beat === 3} />
                </div>
              );
            })}
          </div>
        </MockCard>
      </Rise>

      <Rise order={2} className="mt-3">
        <MockCard
          tone="brand"
          className={cn(
            "flex items-center gap-2 transition-colors duration-300",
            asking && "border-brand/60",
          )}
        >
          <MockIconBox
            className={cn(
              asking &&
                "animate-[metri-lift_700ms_cubic-bezier(0.22,1,0.36,1)]",
            )}
          >
            <SmartphoneIcon size={15} />
          </MockIconBox>
          <span className="min-w-0 flex-1 pr-1">
            <span className="block text-[10px] leading-[13px] font-semibold text-ink-50">
              {t("tour.mock.widgetTitle")}
            </span>
            <span className="mt-0.5 block text-[8.5px] leading-[11px] text-ink-400">
              {t("tour.mock.widgetBody")}
            </span>
          </span>
          <XIcon size={13} className="shrink-0 text-ink-300" />
        </MockCard>
      </Rise>

      <Rise order={3} className="mt-5 mb-2 flex items-center justify-between">
        <p className="text-[10px] font-semibold text-ink-200">
          {t("tour.mock.quickActions")}
        </p>
        <span
          className={cn(
            "flex items-center gap-1 text-[8.5px] font-semibold",
            !instant && "transition-colors duration-300",
            customizing ? "text-ink-200" : "text-ink-400",
          )}
        >
          <GearIcon
            size={10}
            className={cn(
              !instant && "transition-transform duration-500 ease-out",
              customizing && "rotate-90",
            )}
          />
          {t("tour.mock.customize")}
        </span>
      </Rise>
      {/* The tiles rise a row at a time; the nudge is a separate layer, so
          the two animations never share an element. */}
      <div className="grid grid-cols-2 gap-2">
        {tiles.map(({ icon, title, doc, tap }, i) => (
          <Rise key={title} order={4 + Math.floor(i / 2)}>
            <div
              className={cn(nudging && "animate-[metri-nudge_360ms_ease-out]")}
              style={nudging ? delayStyle(i * TILE_STAGGER_MS) : undefined}
            >
              <MockTile
                icon={icon}
                title={title}
                doc={doc}
                pressed={tap && pressed}
              />
            </div>
          </Rise>
        ))}
      </div>
    </PhoneChrome>
  );
};
