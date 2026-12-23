import { ANALYTICS_TIME_ZONE, dayLabel, todayIn } from "@/lib/analytics/range";

import { duePeriod, nextYearly } from "./due";
import type { MessageAudience, MessageInput, MessageStatus } from "./model";

/** The daily run, on the operator's clock (`vercel.json`, 16:00 UTC; a Hobby
 * cron starts anywhere in its hour). */
export const RUN_TIME = "between 10 and 11 am, Mexico City";

const days = (n: number) => (n === 1 ? "1 day" : `${n} days`);

/** When a message goes out, in a few words. */
export const triggerText = (
  { trigger, sendOn, delayDays }: MessageInput,
  today: string,
): string => {
  switch (trigger) {
    case "now":
      return "Once, when you send it";
    case "date":
      return sendOn ? `Once, on ${dayLabel(sendOn, true)}` : "Once, on a day";
    case "yearly":
      return sendOn
        ? `Every year on ${dayLabel(sendOn)}, next ${dayLabel(nextYearly(sendOn, today), true)}`
        : "Every year";
    case "signup":
      return delayDays === null
        ? "Some days after sign-up"
        : delayDays === 0
          ? "On the day each account signs up"
          : `${days(delayDays)} after each sign-up`;
  }
};

const LOCALE_TEXT = { all: "", en: "in English", es: "in Spanish" } as const;
const PLAN_TEXT = {
  all: "accounts",
  free: "free accounts",
  premium: "Premium accounts",
} as const;

/** Who it is for, in a few words. */
export const audienceText = ({
  locale,
  plan,
  emails,
}: MessageAudience): string =>
  [
    emails.length > 0 ? `${emails.length} chosen` : "All",
    PLAN_TEXT[plan],
    LOCALE_TEXT[locale],
  ]
    .filter(Boolean)
    .join(" ");

/** Whether an active message should be going out today: a run that stopped
 * short can be taken up again by hand. */
export const isDueToday = (
  message: MessageInput & { status: MessageStatus; activatedAt: Date | null },
  today: string,
): boolean =>
  message.status === "active" &&
  message.activatedAt !== null &&
  duePeriod(
    message,
    today,
    todayIn(ANALYTICS_TIME_ZONE, message.activatedAt),
  ) !== null;

const STOPPED: Record<string, string> = {
  daily_quota_exceeded:
    "Resend's daily quota is spent. The next daily run goes on from here.",
  monthly_quota_exceeded:
    "Resend's monthly quota is spent. It goes on once there is quota again.",
  time: "There are more to send than fit in one go. The next daily run goes on from here.",
  stopped: "It was stopped before the next batch.",
  no_answer:
    "Resend didn't answer for the last batch. Run it again in ten minutes to find out if it went.",
  unconfirmed:
    "One batch still has no answer from Resend. Run it again in ten minutes to find out if it went.",
  RESEND_API_KEY_missing: "Set RESEND_API_KEY to send email.",
  BETTER_AUTH_SECRET_missing:
    "Set BETTER_AUTH_SECRET: without it there is no unsubscribe link.",
};

/** What a run did, for the toast after it. */
export const runText = (run: {
  sent: number;
  complete: boolean;
  stoppedBy?: string;
}): string => {
  const sent = run.sent === 1 ? "1 email sent." : `${run.sent} emails sent.`;
  if (run.complete) return sent;
  return `${sent} ${STOPPED[run.stoppedBy ?? ""] ?? `Resend refused the rest (${run.stoppedBy}). The next daily run tries again.`}`;
};
