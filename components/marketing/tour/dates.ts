import { DEMO } from "@/components/marketing/tour/demo";
import { useT } from "@/lib/i18n";

/** One day, for walking the persona's calendar. */
export const DAY_MS = 86_400_000;

/** The persona's today (`DEMO.today`) at midnight UTC: the mocks read every
 * date in UTC, so the server and the client draw the same ones. */
export const TODAY_UTC = Date.UTC(
  DEMO.today.year,
  DEMO.today.month - 1,
  DEMO.today.date,
);

/** A day of the persona's month (`DEMO.today`'s) at midnight UTC: `DEMO`
 * keeps such days as dates of the month. */
export const monthDayUtc = (date: number) =>
  Date.UTC(DEMO.today.year, DEMO.today.month - 1, date);

/** A date as the mocks' charts name it, "Nov 16" / "16 nov"
 * (`tour.mock.metrics.dayMonth`). */
export const useDayMonth = () => {
  const t = useT();
  const months = t("tour.mock.metrics.months").split(",");
  return (date: Date | number) => {
    const d = new Date(date);
    return t("tour.mock.metrics.dayMonth", {
      month: months[d.getUTCMonth()],
      day: d.getUTCDate(),
    });
  };
};
