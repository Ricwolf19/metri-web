import { describe, expect, it } from "vitest";

import { createT } from "./i18n/config";
import { isNearbyPlace, mapsSearchUrl, NEARBY_PLACES } from "./nearby";

describe("mapsSearchUrl", () => {
  it("builds the keyless Maps URLs search", () => {
    expect(mapsSearchUrl("gyms near me")).toBe(
      "https://www.google.com/maps/search/?api=1&query=gyms%20near%20me",
    );
  });

  it("encodes accents and anything that would break the query string", () => {
    expect(mapsSearchUrl("gimnasios cerca de mí")).toBe(
      "https://www.google.com/maps/search/?api=1&query=gimnasios%20cerca%20de%20m%C3%AD",
    );
    expect(new URL(mapsSearchUrl("a&b=c #d")).searchParams.get("query")).toBe(
      "a&b=c #d",
    );
  });
});

describe("isNearbyPlace", () => {
  it("accepts every place and nothing else", () => {
    for (const place of NEARBY_PLACES) expect(isNearbyPlace(place)).toBe(true);
    expect(isNearbyPlace("doctor")).toBe(false);
    expect(isNearbyPlace(undefined)).toBe(false);
  });
});

describe("each place's search", () => {
  it.each(["en", "es"] as const)("has a chip and a query in %s", (locale) => {
    const t = createT(locale);
    for (const place of NEARBY_PLACES) {
      expect(t(`nearby.${place}`)).not.toBe(`nearby.${place}`);
      expect(t(`nearby.${place}.query`)).not.toBe(`nearby.${place}.query`);
    }
  });

  // The app's home kit links the same search (`src/features/nearby/nearby.ts`).
  it("words the sporting-goods store as the app does", () => {
    expect(isNearbyPlace("sporting-goods")).toBe(true);
    expect(createT("en")("nearby.sporting-goods.query")).toBe(
      "sporting goods store near me",
    );
    expect(createT("es")("nearby.sporting-goods.query")).toBe(
      "tienda de deportes cerca de mí",
    );
  });
});
