import type { Locale } from "@/lib/i18n/config";

/** The subjects the form offers. `premium` is gone: Premium is a work in
 * progress with nothing to request yet, so it is no choice here. */
export const CONTACT_TOPICS = [
  "feedback",
  "bug",
  "partnership",
  "other",
] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const isContactTopic = (v: unknown): v is ContactTopic =>
  typeof v === "string" && (CONTACT_TOPICS as readonly string[]).includes(v);

const DEFAULT_TOPIC: ContactTopic = "feedback";

/** The topic a `?topic=` link opens the form on. An unknown one opens on the
 * default rather than failing: older app builds' guides still link
 * `?topic=premium`, and the page must keep answering them. */
export const seededTopic = (param: string | null): ContactTopic =>
  isContactTopic(param) ? param : DEFAULT_TOPIC;

/** Payload the contact form sends to the `sendContactMessage` server action. */
export type ContactInput = {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  /** reCAPTCHA v3 token; `null` when reCAPTCHA isn't configured. */
  token: string | null;
  locale: Locale;
};

export const MESSAGE_MAX = 5000;
