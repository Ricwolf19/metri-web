import { ANALYTICS_TIME_ZONE } from "@/lib/analytics/range";
import { timeAgo } from "@/lib/lists/user-facts";

/**
 * Instants on the users pages, in the operator's clock
 * (`ANALYTICS_TIME_ZONE`), so the server's HTML and the browser's render
 * print the same time wherever either runs. ICU builds can still differ in a
 * space or two, and a relative time moves on between the two renders, so
 * each `<time>` keeps the server's text instead of warning.
 */

const DATE_TIME = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: ANALYTICS_TIME_ZONE,
});

const DATE = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: ANALYTICS_TIME_ZONE,
});

export const formatDateTime = (iso: string) => DATE_TIME.format(new Date(iso));

/** An instant, as a date and time or (`date`) the day alone; the full
 * instant shows on hover either way. */
export const When = ({
  iso,
  date = false,
  className,
}: {
  iso: string;
  date?: boolean;
  className?: string;
}) => (
  <time
    dateTime={iso}
    title={formatDateTime(iso)}
    className={className}
    suppressHydrationWarning
  >
    {date ? DATE.format(new Date(iso)) : formatDateTime(iso)}
  </time>
);

/** "3 h ago", with the full instant on hover. */
export const Ago = ({
  iso,
  className,
}: {
  iso: string;
  className?: string;
}) => (
  <time
    dateTime={iso}
    title={formatDateTime(iso)}
    className={className}
    suppressHydrationWarning
  >
    {timeAgo(iso)}
  </time>
);
