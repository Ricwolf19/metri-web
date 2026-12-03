import type { AdminPage } from "@/components/admin/nav";
import { ANALYTICS_ZONE_LABEL } from "@/lib/analytics/range";

/**
 * The static words of a user's admin page, shared by the page (`UserDetail`)
 * and its loader (`UserDetailSkeleton`), so the loader prints the same header
 * and section titles. Plain data: the skeleton imports it without the page.
 */

/** The header. Not in `ADMIN_PAGES`: that map is the sidebar's, one entry
 * per link, and this page is reached from the list. */
export const USER_PAGE: AdminPage = {
  kicker: "People · Users",
  title: "User",
  description:
    "One account in full: how it signs in, every stored session and client, what it has used, and the signals worth a second look. Read-only.",
};

export const USER_SECTIONS = {
  signals: {
    title: "Signals",
    description:
      "Hints worth a second look, never a verdict: each says what else looks the same. Read them with the activity and sessions below.",
  },
  activity: {
    title: "Activity",
    description: "What the account has used, from the app's own tables.",
  },
  sessions: {
    title: "Sessions",
    description: `Every session still stored, newest first. Signing out deletes a session, and last seen moves when Better Auth refreshes one, about once a day of use. Times are ${ANALYTICS_ZONE_LABEL} time.`,
  },
} as const;
