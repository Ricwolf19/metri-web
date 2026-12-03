import { describe, expect, it } from "vitest";

import { LEGACY_ORIGINS, legacyTarget } from "./legacy-domain";

const NEW_SITE = "https://metrifitness.com";

describe("legacyTarget", () => {
  it.each(["metri.info", "www.metri.info"])(
    "moves a page on %s to the same path and query on the new site",
    (host) => {
      const target = legacyTarget(
        new URL(`https://${host}/es/herramientas/calculadora-1rm?w=80&r=5`),
        NEW_SITE,
      );
      expect(target?.href).toBe(
        "https://metrifitness.com/es/herramientas/calculadora-1rm?w=80&r=5",
      );
    },
  );

  it("leaves the new domain's own pages where they are", () => {
    expect(
      legacyTarget(new URL("https://metrifitness.com/tools"), NEW_SITE),
    ).toBeNull();
  });

  it("redirects nothing while the site is still the old domain", () => {
    expect(
      legacyTarget(new URL("https://metri.info/tools"), "https://metri.info"),
    ).toBeNull();
    expect(
      legacyTarget(
        new URL("https://www.metri.info/tools"),
        "https://metri.info",
      ),
    ).toBeNull();
  });

  it("trusts the old domain's origins, which still serve the API", () => {
    expect(LEGACY_ORIGINS).toEqual([
      "https://metri.info",
      "https://www.metri.info",
    ]);
  });
});
