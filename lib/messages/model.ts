import { isDay } from "@/lib/analytics/range";
import type { Locale } from "@/lib/i18n/config";
import { isOneOf } from "@/lib/utils";

import { isMessageLink } from "./text";

/**
 * What a message is, shared by the admin's form and the server that stores
 * and sends it. Client-safe. `parseMessage` is the trust boundary: nothing is
 * stored without it, and a message is only switched on once `messageProblems`
 * finds none.
 */

export type MessageContent = {
  subject: string;
  heading: string;
  /** `text.ts`'s markup. */
  body: string;
  /** The button; both or neither. */
  ctaLabel: string;
  ctaUrl: string;
};

const AUDIENCE_LOCALES = ["all", "en", "es"] as const;
const AUDIENCE_PLANS = ["all", "free", "premium"] as const;

export type MessageAudience = {
  locale: (typeof AUDIENCE_LOCALES)[number];
  plan: (typeof AUDIENCE_PLANS)[number];
  /** Only these accounts, lower case; empty = everyone the rest allows. */
  emails: string[];
};

/** What sets a message off: a person, a day, the same day every year, or a
 * number of days after each account signed up. */
const TRIGGERS = ["now", "date", "yearly", "signup"] as const;
export type MessageTrigger = (typeof TRIGGERS)[number];

/** Whether a trigger waits for a day of the calendar (`sendOn`). */
export const isDated = (trigger: MessageTrigger): boolean =>
  trigger === "date" || trigger === "yearly";

export const STATUSES = ["draft", "active", "sent"] as const;
export type MessageStatus = (typeof STATUSES)[number];

export type MessageInput = {
  content: Record<Locale, MessageContent>;
  audience: MessageAudience;
  trigger: MessageTrigger;
  sendOn: string | null;
  delayDays: number | null;
};

export const LIMITS = {
  subject: 120,
  heading: 120,
  body: 5000,
  ctaLabel: 40,
  ctaUrl: 500,
  emails: 200,
  delayDays: 365,
} as const;

const EMPTY_CONTENT: MessageContent = {
  subject: "",
  heading: "",
  body: "",
  ctaLabel: "",
  ctaUrl: "",
};

export const EMPTY_MESSAGE: MessageInput = {
  content: { en: EMPTY_CONTENT, es: EMPTY_CONTENT },
  audience: { locale: "all", plan: "all", emails: [] },
  trigger: "now",
  sendOn: null,
  delayDays: null,
};

const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

/** "ana@x.com, luis@y.com" (commas, spaces or lines) as a clean list. */
export const readEmails = (text: string): string[] => [
  ...new Set(
    text
      .split(/[\s,;]+/)
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  ),
];

const isEmail = (value: unknown): value is string =>
  typeof value === "string" && EMAIL_RE.test(value);

const isDelay = (value: unknown): value is number =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= LIMITS.delayDays;

/** `value` as an object to read keys off; anything else has none. */
const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};

const parseContent = (value: unknown): MessageContent | null => {
  const raw = record(value);
  const out = { ...EMPTY_CONTENT };
  for (const key of Object.keys(out) as (keyof MessageContent)[]) {
    const text = raw[key] ?? "";
    if (typeof text !== "string" || text.length > LIMITS[key]) return null;
    // A subject with a line break would be a header injection.
    out[key] = key === "body" ? text.trim() : text.replace(/\s+/g, " ").trim();
  }
  return out;
};

/** A message as sent by the form (or read back from the row), or null when it
 * isn't one. A draft may be unfinished: see `messageProblems`. */
export const parseMessage = (value: unknown): MessageInput | null => {
  const raw = record(value);
  const en = parseContent(record(raw.content).en);
  const es = parseContent(record(raw.content).es);
  const { locale, plan, emails } = record(raw.audience);
  const { trigger, sendOn, delayDays } = raw;
  if (
    !en ||
    !es ||
    !isOneOf(AUDIENCE_LOCALES, locale) ||
    !isOneOf(AUDIENCE_PLANS, plan) ||
    !Array.isArray(emails) ||
    emails.length > LIMITS.emails ||
    !emails.every(isEmail) ||
    !isOneOf(TRIGGERS, trigger)
  )
    return null;
  // Only what the trigger uses is kept, and a draft may still lack it.
  const day = isDated(trigger) ? (sendOn ?? null) : null;
  const delay = trigger === "signup" ? (delayDays ?? null) : null;
  if (day !== null && !isDay(day)) return null;
  if (delay !== null && !isDelay(delay)) return null;
  return {
    content: { en, es },
    audience: { locale, plan, emails: readEmails(emails.join(" ")) },
    trigger,
    sendOn: day,
    delayDays: delay,
  };
};

const LANGUAGE: Record<Locale, string> = { en: "English", es: "Spanish" };

/** The languages a message must be written in: each its audience reads. */
export const messageLocales = ({ locale }: MessageAudience): Locale[] =>
  locale === "all" ? ["en", "es"] : [locale];

/** What still keeps a message from going out, in the operator's words. */
export const messageProblems = (
  message: MessageInput,
  today: string,
): string[] => {
  const problems: string[] = [];
  for (const locale of messageLocales(message.audience)) {
    const { subject, heading, body, ctaLabel, ctaUrl } =
      message.content[locale];
    const missing = [
      !subject && "a subject",
      !heading && "a heading",
      !body && "a body",
    ].filter(Boolean);
    if (missing.length > 0)
      problems.push(
        `The ${LANGUAGE[locale]} email needs ${missing.join(", ")}.`,
      );
    if (Boolean(ctaLabel) !== Boolean(ctaUrl))
      problems.push(
        `The ${LANGUAGE[locale]} button needs both its words and its link.`,
      );
    if (ctaUrl && !isMessageLink(ctaUrl))
      problems.push(
        `The ${LANGUAGE[locale]} button's link must be https:// or a path like /programs.`,
      );
    // A template's blanks left unfilled.
    if (/\[\[.*?\]\]/.test([subject, heading, body, ctaLabel, ctaUrl].join()))
      problems.push(
        `The ${LANGUAGE[locale]} email still has a [[blank]] to fill in.`,
      );
  }
  const { emails } = message.audience;
  const wrong = emails.filter((email) => !isEmail(email));
  if (wrong.length > 0)
    problems.push(`Not an email address: ${wrong.join(", ")}.`);
  if (emails.length > LIMITS.emails)
    problems.push(`Name at most ${LIMITS.emails} accounts.`);
  if (isDated(message.trigger)) {
    if (!message.sendOn) problems.push("Pick the day it goes out.");
    else if (message.trigger === "date" && message.sendOn < today)
      problems.push("The day it goes out has passed.");
  }
  if (message.trigger === "signup" && !isDelay(message.delayDays))
    problems.push(
      `Say how many days after sign-up it goes out, up to ${LIMITS.delayDays}.`,
    );
  return problems;
};
