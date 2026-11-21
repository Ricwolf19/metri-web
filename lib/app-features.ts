import { isOneOf } from "@/lib/utils";

/**
 * What the Metri mobile app does that the web points at: a guide places
 * `<AppCallout feature="…" />` where a section describes it, and a roadmap
 * step names the one that carries it out. Each id's copy lives in i18n as
 * `app.feature.<id>`, one sentence about what the app keeps on the phone.
 * Keep every claim true to the app as it ships (the landing tour's `tour.*`
 * copy is the reference); an id the app loses goes, along with its uses.
 */
export const APP_FEATURES = [
  "weighins",
  "measurements",
  "checkin",
  "food",
  "program",
  "rest",
  "plates",
  "strength",
  "volume",
  "energy",
] as const;

export type AppFeature = (typeof APP_FEATURES)[number];

export const isAppFeature = (value: unknown): value is AppFeature =>
  isOneOf(APP_FEATURES, value);
