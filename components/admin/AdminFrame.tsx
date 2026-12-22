"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import {
  isRail,
  isToggleShortcut,
  parseSidebarPref,
  SIDEBAR_COOKIE,
  SIDEBAR_WIDE_QUERY,
  type SidebarPref,
  toggledPref,
} from "@/components/admin/shell";

const DESKTOP_QUERY = "(min-width: 64rem)";

const subscribeWide = (onChange: () => void) => {
  const mq = window.matchMedia(SIDEBAR_WIDE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** `xl` or wider. The server (and hydration) assume wide: in `auto` the CSS
 * draws the rail below `xl` anyway; only the tooltips and the flyout wait for
 * the browser to say which it is. */
const useWide = () =>
  useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(SIDEBAR_WIDE_QUERY).matches,
    () => true,
  );

type RailState = {
  /** The icon rail is on screen now (from `lg` up). */
  rail: boolean;
  toggle: () => void;
};

const RailContext = createContext<RailState>({ rail: false, toggle: () => {} });

/** The sidebar's state, for the parts that differ in the rail beyond CSS
 * (tooltips, the subsections' flyout, the toggle's label). */
export const useAdminRail = () => useContext(RailContext);

/**
 * The shell's root: holds whether the desktop sidebar is the icon rail,
 * writes it to `data-rail` (the `rail:` variant draws everything from it, so
 * the first paint matches the cookie the server read), remembers a toggle in
 * the `admin-sidebar` cookie, and toggles on ⌘B / Ctrl+B (not while typing in
 * a field, and only from `lg` up, where there is a sidebar to toggle).
 */
export const AdminFrame = ({
  initial,
  children,
}: {
  initial: SidebarPref;
  children: React.ReactNode;
}) => {
  const [pref, setPref] = useState(initial);
  const wide = useWide();
  const rail = isRail(pref, wide);

  const toggle = useCallback(() => {
    const next = toggledPref(rail);
    setPref(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next}; path=/admin; max-age=31536000; samesite=lax`;
  }, [rail]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || !isToggleShortcut(e)) return;
      if (!window.matchMedia(DESKTOP_QUERY).matches) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const value = useMemo(() => ({ rail, toggle }), [rail, toggle]);

  return (
    <RailContext.Provider value={value}>
      <div data-admin-shell data-rail={pref} className="lg:flex">
        {children}
      </div>
    </RailContext.Provider>
  );
};

const noSubscribe = () => () => {};
const cookiePref = () =>
  parseSidebarPref(
    document.cookie.match(new RegExp(`(?:^|; )${SIDEBAR_COOKIE}=([^;]*)`))?.[1],
  );

/**
 * `AdminShellSkeleton`'s root. The skeleton is the layout's Suspense
 * fallback, prerendered before any request, so no server reads the cookie
 * for it: the prerendered HTML shows `auto` (what a first visit gets anyway),
 * and the browser reads the cookie itself, at once on a client navigation
 * into /admin, right after hydration on a full load.
 */
export const SkeletonRailFrame = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const pref = useSyncExternalStore(noSubscribe, cookiePref, () => "auto");
  return (
    <div data-admin-shell data-rail={pref} className="lg:flex">
      {children}
    </div>
  );
};
