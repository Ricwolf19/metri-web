"use client";

import {
  type ComponentType,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from "react";

import {
  AppleIcon,
  BookIcon,
  ChevronLeftIcon,
  DumbbellIcon,
  FlaskIcon,
  GearIcon,
  HomeIcon,
  type IconProps,
} from "@/components/icons";
import { MetriMark } from "@/components/layout/MetriMark";
import { DEMO } from "@/components/marketing/tour/demo";
import { GLIDE, TAB_POP } from "@/components/marketing/tour/live";
import { MockIconButton } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

const SIGNAL_BARS = [3, 5, 7, 9];

/** The app's four tabs, in its order (`src/app/(tabs)/_layout.tsx`). Guides &
 * tools is no tab: the book in every tab's header opens it. */
const MOCK_TABS = [
  { id: "home", icon: HomeIcon, labelKey: "tour.tab.home" },
  { id: "train", icon: DumbbellIcon, labelKey: "tour.tab.train" },
  { id: "metrics", icon: null, labelKey: "tour.tab.metrics" },
  { id: "nutrition", icon: AppleIcon, labelKey: "tour.tab.nutrition" },
] as const satisfies readonly {
  id: string;
  icon: ComponentType<IconProps> | null;
  labelKey: TranslationKey;
}[];

export type MockTabId = (typeof MOCK_TABS)[number]["id"];

/** A nested screen's fixed top bar (`TopBar`): back, the page's title and
 * subtitle, its own actions on the right (`MockIconButton`s). */
type MockBar = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
};

/** Where the content has scrolled: the element marked `data-anchor={to}`,
 * its top under the screen's top edge, or (`end`) its bottom above the
 * screen's bottom edge. Null is the top of the screen. */
export type MockScroll = { to: string; align?: "top" | "end" } | null;

/** Room left between a scrolled-to anchor and the screen's edge. */
const SCROLL_MARGIN = 10;

/** An element's layout offset inside `root` (its positioned ancestor):
 * transforms (a phone scaled to fit, a card rising in) never count. */
const offsetWithin = (el: HTMLElement, root: HTMLElement) => {
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; ) {
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return y;
};

type PhoneChromeProps = {
  /** A tab screen: the tab lit in the docked bar. */
  tab?: MockTabId;
  /** A tab's title row (`TabHeader`), the first block of its content. */
  title?: string;
  /** What the tab is for, under its title row. */
  subtitle?: string;
  /** A nested screen instead: its fixed top bar, and no tab bar. */
  bar?: MockBar;
  /** Fixed under the top bar, above the scrolling content (the session strip,
   * a search and its split). */
  pinned?: ReactNode;
  /** In the layout under the scrolling content (the workout's docked rest
   * timer and ± bar): the content ends at its top edge. */
  dock?: ReactNode;
  /** The scrolling content, laid out at the mock scale (`mock-ui.tsx`). */
  children: ReactNode;
  /** Where the content has scrolled (`MockScroll`); changes glide (700 ms),
   * so a beat can scroll the screen. Measured from the layout, so it lands
   * on the same anchor at every phone width. Snap it back on beat 0. */
  scroll?: MockScroll;
  /** The seam (beat 0): drop the scroll's glide, so it snaps. */
  instant?: boolean;
  /** Layers over the whole screen (a sheet and its scrim). Position them
   * yourself (`absolute inset-0 ...`). */
  overlay?: ReactNode;
};

/**
 * The frame every mocked screen shares, drawn like the Android app since its
 * docked redesign: the status bar, then either
 * - a tab screen: content that starts with the tab's title row (the large
 *   title, the avatar in its sync ring, the beta flask, the book that opens
 *   Guides & tools and the gear menu) and scrolls away with it, over the
 *   docked tab bar (full width, solid, a hairline on top; the active tab's
 *   icon pops into a lime pill), or
 * - a nested screen: its fixed top bar, content pinned under it and the
 *   scrolling content, with no tab bar.
 * Nothing floats and nothing hides on scroll. The app is dark only, so the
 * mocks follow nothing else.
 */
export const PhoneChrome = ({
  tab,
  title,
  subtitle,
  bar,
  pinned,
  dock,
  children,
  scroll = null,
  instant = false,
  overlay,
}: PhoneChromeProps) => {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const to = scroll?.to ?? null;
  const align = scroll?.align ?? "top";

  // The offset is layout, read once the anchor is laid out and again when
  // the content resizes (an entry growing in under the anchor); it never goes
  // through state, so a beat costs no second render.
  useLayoutEffect(() => {
    const view = viewport.current;
    const box = content.current;
    if (!view || !box) return;
    const apply = () => {
      const anchor = to
        ? box.querySelector<HTMLElement>(`[data-anchor="${to}"]`)
        : null;
      let y = 0;
      if (anchor) {
        const top = offsetWithin(anchor, box);
        y =
          align === "end"
            ? top + anchor.offsetHeight - view.clientHeight + SCROLL_MARGIN
            : top - SCROLL_MARGIN;
        y = Math.min(Math.max(0, y), box.offsetHeight - view.clientHeight);
      }
      box.style.transform = y > 0 ? `translateY(${-y}px)` : "";
    };
    apply();
    if (!to) return;
    const resize = new ResizeObserver(apply);
    resize.observe(box);
    return () => resize.disconnect();
  }, [to, align]);

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-ink-900 text-[10px] leading-tight text-ink-50 select-none">
      <StatusBar />
      {bar && <TopBar {...bar} />}
      {pinned}
      <div ref={viewport} className="relative min-h-0 flex-1 overflow-hidden">
        <div
          ref={content}
          className={cn("relative px-3.5 pb-6", !instant && GLIDE)}
        >
          {title && <TabHeader title={title} subtitle={subtitle} />}
          {children}
        </div>
      </div>
      {dock}
      {tab && <TabBar tab={tab} />}
      {/* Android's gesture bar, in the bottom inset the bars keep clear. */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[5px] left-1/2 z-40 h-[3px] w-16 -translate-x-1/2 rounded-full bg-ink-300/70"
      />
      {overlay}
    </div>
  );
};

/** Android's status bar over the safe area the content never scrolls into. */
const StatusBar = () => (
  <div className="flex h-6 shrink-0 items-center justify-between bg-ink-900 px-5 pt-1 text-[9px] font-medium text-ink-200">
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

/** The avatar in its sync ring, the app's only sync signal (Premium alone
 * shows one). Cloud sync is paused in the app (`SYNC_PAUSED`), so the ring
 * is its `paused` state (`SyncRing`): solid ink-500, a neutral grey, never
 * lime's "synced". No photo set, so the avatar is the isotype. */
const SyncAvatar = () => (
  <span className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink-500">
    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-ink-950">
      <MetriMark className="h-[13px] w-[13px]" />
    </span>
  </span>
);

/** A tab's title row (`TabHeader`): the title on one line, then the avatar,
 * the beta flask, the book and the gear, in that order; the lead under it. */
const TabHeader = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) => (
  <div className="mb-3.5 pt-1.5">
    <div className="flex min-h-[34px] items-center gap-2">
      <p className="min-w-0 flex-1 truncate text-[20px] leading-[25px] font-bold text-ink-50">
        {title}
      </p>
      <span className="flex shrink-0 items-center gap-[7px]">
        <SyncAvatar />
        <MockIconButton tone="tint">
          <FlaskIcon size={12} />
        </MockIconButton>
        <MockIconButton>
          <BookIcon size={13} />
        </MockIconButton>
        <MockIconButton>
          <GearIcon size={13} />
        </MockIconButton>
      </span>
    </div>
    {subtitle && (
      <p className="mt-1 text-[10px] leading-[14px] text-ink-400">{subtitle}</p>
    )}
  </div>
);

/** A nested screen's top bar (`TopBar`): ink-900 like the page, fixed. */
const TopBar = ({ title, subtitle, actions }: MockBar) => (
  <div className="flex min-h-[34px] shrink-0 items-center px-3.5">
    <ChevronLeftIcon size={18} className="mr-1 -ml-1.5 shrink-0 text-ink-100" />
    <span className="min-w-0 flex-1">
      <span
        className={cn(
          "block truncate font-semibold text-ink-50",
          subtitle
            ? "text-[10.5px] leading-[13px]"
            : "text-[12px] leading-[15px]",
        )}
      >
        {title}
      </span>
      {subtitle && (
        <span className="block truncate text-[8.5px] leading-[11px] text-ink-400">
          {subtitle}
        </span>
      )}
    </span>
    {actions && (
      <span className="ml-2 flex shrink-0 items-center gap-[7px]">
        {actions}
      </span>
    )}
  </div>
);

/** The docked tab bar (`TabBar`): Material's navigation bar, in the layout
 * under the screens, never hiding. */
const TabBar = ({ tab }: { tab: MockTabId }) => {
  const t = useT();
  return (
    <div className="shrink-0 border-t border-ink-700 bg-ink-900 px-1 pt-[5px] pb-3">
      <div className="flex">
        {MOCK_TABS.map(({ id, icon: Icon, labelKey }) => {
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
                  "flex h-[22px] w-[45px] max-w-full items-center justify-center rounded-full",
                  active && cn(TAB_POP, "bg-brand/13"),
                )}
              >
                {Icon ? (
                  <Icon size={14} strokeWidth={active ? 2.4 : 2} />
                ) : (
                  <MetriMark className="h-[15px] w-[15px] text-current" />
                )}
              </span>
              <span className="mt-0.5 w-full truncate text-center text-[8.5px] leading-[11px] font-medium">
                {t(labelKey)}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};
