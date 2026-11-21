"use client";

import {
  ChevronLeftIcon,
  FlaskIcon,
  GearIcon,
  HelpIcon,
} from "@/components/icons";
import { MetriMark } from "@/components/layout/MetriMark";
import { DEMO } from "@/components/marketing/tour/demo";
import { GLIDE, TAB_POP } from "@/components/marketing/tour/live";
import { TOUR_STEPS, type TourStepId } from "@/lib/app-tour";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SIGNAL_BARS = [3, 5, 7, 9];

/** The avatar ring's colour: lime once synced, sky while a sync runs (the
 * app's `SyncRing`; only Premium accounts show one). */
type MockSync = "synced" | "syncing";

/** A pushed (stack) screen's pill: back chevron, title and subtitle, the
 * screen's own actions on the right. The app hides the tab bar there. */
type MockPushed = {
  title: string;
  subtitle?: string;
  /** Right side of the pill; use `PillAction` for the round buttons. */
  actions?: React.ReactNode;
};

type PhoneChromeProps = {
  /** The tab this screen belongs to: lit in the tab bar (and the screen's
   * identity even when `pushed` hides the bar). */
  tab: TourStepId;
  /** The scrolling content, laid out at the mock scale (`mock-ui.tsx`). */
  children: React.ReactNode;
  /** In-content large title (`ScreenTitle`). Tab screens have none except
   * Nutrition; the bar itself never shows one. */
  title?: string;
  subtitle?: string;
  /** Turns this into a pushed screen (the workout): back-and-title pill, no
   * avatar, no tab bar. */
  pushed?: MockPushed;
  /** The avatar's sync ring. Default `synced`. */
  sync?: MockSync;
  /** How far the content has scrolled, in px; changes glide (700 ms), so a
   * beat can scroll the screen. Snap it back on beat 0. */
  scroll?: number;
  /** The seam (beat 0): drop the frame's transitions, the scroll glide and
   * the sync ring's colour, so it snaps. */
  instant?: boolean;
  /** Pinned layers over the content and under the bars (a rest bar, a sheet
   * or modal). Position them yourself inside the screen (`absolute ...`). */
  overlay?: React.ReactNode;
};

/**
 * The frame every mocked screen shares, drawn like the Android app: the
 * status bar; the floating pill `TopBar` (avatar in its sync ring and the beta
 * flask on the left, FAQ and settings chips on the right, no title); content
 * that scrolls under both bars; and the floating pill tab bar from
 * `(tabs)/_layout`: the active tab is a lime icon in a lime/13 % pill with a
 * lime label, and its icon pops (0.92 → 1, 180 ms) when it appears. The app
 * is dark only, so the mocks follow nothing else.
 */
export const PhoneChrome = ({
  tab,
  children,
  title,
  subtitle,
  pushed,
  sync = "synced",
  scroll = 0,
  instant = false,
  overlay,
}: PhoneChromeProps) => (
  <div className="relative h-full overflow-hidden bg-ink-900 text-[10px] leading-tight text-ink-50 select-none">
    <div
      className={cn("px-3.5 pt-[74px] pb-20", !instant && GLIDE)}
      style={scroll ? { transform: `translateY(${-scroll}px)` } : undefined}
    >
      {title && (
        <div className="mb-3.5">
          <p className="text-[20px] leading-[25px] font-bold text-ink-50">
            {title}
          </p>
          {subtitle && (
            <p className="mt-1 text-[10px] leading-[14px] text-ink-400">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </div>

    {overlay}

    <StatusBar />
    <TopPill pushed={pushed} sync={sync} instant={instant} />
    {!pushed && <TabBar tab={tab} />}
  </div>
);

/** Android's status bar over the safe area the content never scrolls into. */
const StatusBar = () => (
  <div className="absolute inset-x-0 top-0 z-10 flex h-6 items-center justify-between bg-ink-900 px-5 pt-1 text-[9px] font-medium text-ink-200">
    <span>{DEMO.clock}</span>
    <span className="flex items-center gap-1.5" aria-hidden>
      <span className="flex items-end gap-px">
        {SIGNAL_BARS.map((h) => (
          <span
            key={h}
            className="w-[3px] rounded-[1px] bg-ink-200"
            style={{ height: h }}
          />
        ))}
      </span>
      <span className="flex h-[9px] w-4 items-center rounded-[2px] border border-ink-300 p-px">
        <span className="h-full w-[70%] rounded-[1px] bg-ink-200" />
      </span>
    </span>
  </div>
);

/** A 36 dp round chip in the top pill. */
const Chip = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <span
    className={cn(
      "flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-full bg-ink-800 text-ink-300",
      className,
    )}
  >
    {children}
  </span>
);

/** A round action for a pushed screen's pill: `danger` (discard ×) or
 * `brand` (finish ✓), as the workout screen's `IconButton`s. */
export const PillAction = ({
  tone,
  children,
}: {
  tone: "danger" | "brand";
  children: React.ReactNode;
}) => (
  <Chip
    className={cn(
      tone === "brand" && "bg-brand text-brand-contrast",
      tone === "danger" && "text-red-500",
    )}
  >
    {children}
  </Chip>
);

const TopPill = ({
  pushed,
  sync,
  instant,
}: {
  pushed?: MockPushed;
  sync: MockSync;
  instant: boolean;
}) => (
  <div className="absolute inset-x-[11px] top-[26px] z-20 rounded-full border border-ink-700/60 bg-ink-850/95 shadow-[0_6px_14px_rgb(0_0_0/0.3)]">
    <div className="flex items-center gap-2 px-3 py-[6px]">
      {pushed ? (
        <>
          <ChevronLeftIcon size={18} className="-ml-1 shrink-0 text-ink-100" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[10.5px] leading-[13px] font-semibold text-ink-50">
              {pushed.title}
            </span>
            {pushed.subtitle && (
              <span className="block truncate text-[7.5px] leading-[10px] text-ink-400">
                {pushed.subtitle}
              </span>
            )}
          </span>
          {pushed.actions && (
            <span className="flex shrink-0 items-center gap-1.5">
              {pushed.actions}
            </span>
          )}
        </>
      ) : (
        <>
          <span
            className={cn(
              "flex h-[25px] w-[25px] shrink-0 items-center justify-center rounded-full border-[1.5px]",
              !instant && "transition-colors duration-300",
              sync === "syncing" ? "border-sky-400" : "border-brand",
            )}
          >
            {/* No photo set: the app's avatar is the Metri isotype. */}
            <span className="flex h-[19px] w-[19px] items-center justify-center rounded-full bg-ink-950">
              <MetriMark className="h-[14px] w-[14px]" />
            </span>
          </span>
          <Chip className="border border-brand/30 bg-brand/10 text-brand">
            <FlaskIcon size={12} />
          </Chip>
          <span className="flex-1" />
          <Chip>
            <HelpIcon size={13} />
          </Chip>
          <Chip>
            <GearIcon size={13} />
          </Chip>
        </>
      )}
    </div>
  </div>
);

const TabBar = ({ tab }: { tab: TourStepId }) => {
  const t = useT();
  return (
    <div className="absolute inset-x-[11px] bottom-[10px] z-20 flex rounded-full border border-ink-700/60 bg-ink-850/95 px-1 py-[5px] shadow-[0_8px_16px_rgb(0_0_0/0.45)]">
      {TOUR_STEPS.map(({ id, icon: Icon, tabKey }) => {
        const active = id === tab;
        return (
          <span
            key={id}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center",
              active ? "text-brand" : "text-ink-400",
            )}
          >
            <span
              className={cn(
                "flex h-[22px] w-10 max-w-full items-center justify-center rounded-full",
                active && cn(TAB_POP, "bg-brand/13"),
              )}
            >
              {id === "metrics" ? (
                <MetriMark className="h-[15px] w-[15px] text-current" />
              ) : (
                <Icon size={14} strokeWidth={active ? 2.4 : 2} />
              )}
            </span>
            <span className="mt-px w-full truncate text-center text-[7px] leading-[9px] font-medium">
              {t(tabKey)}
            </span>
          </span>
        );
      })}
    </div>
  );
};
