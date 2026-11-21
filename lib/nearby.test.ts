import { describe, expect, it } from "vitest";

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
