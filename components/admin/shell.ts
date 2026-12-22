/** The page column's frame, shared by `AdminShell` and `AdminShellSkeleton`. */
export const ADMIN_PAGE_FRAME =
  "mx-auto w-full max-w-7xl px-6 py-8 lg:px-10 lg:py-10";

/**
 * How the desktop sidebar is shown, written to `data-rail` on the shell (the
 * `rail:` variant in `globals.css` reads it):
 * - `auto` (no choice made yet): the icon rail between `lg` and `xl`, where
 *   a 16rem column would leave the page cramped, the full sidebar from `xl`;
 * - `expanded` / `collapsed`: the admin's own choice, at every desktop width.
 */
export type SidebarPref = "auto" | "expanded" | "collapsed";

/** The cookie that remembers the choice, read on the server by the shell so
 * the first paint is already right. Scoped to /admin. */
export const SIDEBAR_COOKIE = "admin-sidebar";

/** Where the `auto` rail gives way to the full sidebar (Tailwind's `xl`),
 * kept equal to the `rail:` variant's media query. */
export const SIDEBAR_WIDE_QUERY = "(min-width: 80rem)";

export const parseSidebarPref = (value: string | undefined): SidebarPref =>
  value === "expanded" || value === "collapsed" ? value : "auto";

/** Whether the icon rail shows, given the choice and whether the screen is
 * `xl` or wider. */
export const isRail = (pref: SidebarPref, wide: boolean) =>
  pref === "collapsed" || (pref === "auto" && !wide);

/** The choice the toggle writes: the opposite of what is on screen now. */
export const toggledPref = (rail: boolean): SidebarPref =>
  rail ? "expanded" : "collapsed";

/** ⌘B / Ctrl+B, the toggle's shortcut, unless the key lands in a field. */
export const isToggleShortcut = (e: {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  target: EventTarget | null;
}) => {
  if (e.key.toLowerCase() !== "b" || e.altKey || e.shiftKey) return false;
  if (!(e.metaKey || e.ctrlKey)) return false;
  const el = e.target as HTMLElement | null;
  if (!el || typeof el.closest !== "function") return true;
  return !el.closest(
    "input, textarea, select, [contenteditable=''], [contenteditable='true']",
  );
};
