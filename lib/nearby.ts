import { isOneOf } from "@/lib/utils";

/**
 * Places the web can point someone to in person: a guide places
 * `<NearbyLinks place="…" />` where a section ends in something to do outside
 * the screen, and the roadmap picks its own (`lib/roadmap/nearby.ts`). Each id's
 * copy lives in i18n: `nearby.<id>` is the chip, `nearby.<id>.query` the search
 * text, worded for each language ("cerca de mí", not a translation of "near me").
 * The mobile app keeps the same places and the same words
 * (`src/features/nearby/nearby.ts`), `sporting-goods` included, for the home kit.
 *
 * A link is a keyless Google Maps URL (the documented "Maps URLs" search): no
 * API key, no billing, no geolocation here. Google, or the Maps app on a phone,
 * finds the person on its own, so Metri never sees or stores where they are,
 * and the results are Google's listings, not recommendations of ours.
 */
export const NEARBY_PLACES = [
  "gym",
  "nutritionist",
  "supplements",
  "sporting-goods",
] as const;

export type NearbyPlace = (typeof NEARBY_PLACES)[number];

export const isNearbyPlace = (value: unknown): value is NearbyPlace =>
  isOneOf(NEARBY_PLACES, value);

/** A Google Maps search for `query`, which opens the Maps app on a phone. */
export const mapsSearchUrl = (query: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
