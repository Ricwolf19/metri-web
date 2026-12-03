import { describe, expect, it } from "vitest";

import { isAppClaim, signUpRateRule } from "./sign-up-gate";

/** What the Metri app's expo() client sends on sign-up (native fetch: no
 * Origin, no fetch metadata). */
const APP = {
  "expo-origin": "metri://",
  "x-skip-oauth-proxy": "true",
  "user-agent": "okhttp/4.12.0",
};

/** What a browser adds to any fetch POST, and page script can't remove. */
const BROWSER = {
  origin: "https://metrifitness.com",
  "sec-fetch-site": "same-origin",
  "sec-fetch-mode": "cors",
  "sec-fetch-dest": "empty",
};

describe("isAppClaim", () => {
  it("accepts the app's request", () => {
    expect(isAppClaim(new Headers(APP))).toBe(true);
  });

  it("accepts it after the expo() plugin copied expo-origin into Origin", () => {
    expect(isAppClaim(new Headers({ ...APP, origin: "metri://" }))).toBe(true);
  });

  it("refuses a request without the claim, or with another scheme", () => {
    expect(isAppClaim(new Headers())).toBe(false);
    expect(
      isAppClaim(new Headers({ "expo-origin": "exp://192.168.0.2" })),
    ).toBe(false);
    expect(
      isAppClaim(new Headers({ "expo-origin": "https://metrifitness.com" })),
    ).toBe(false);
  });

  it("refuses a browser that adds the claim to its own request", () => {
    expect(isAppClaim(new Headers({ ...APP, ...BROWSER }))).toBe(false);
    // Fetch metadata alone gives the browser away, Origin or not.
    expect(isAppClaim(new Headers({ ...APP, "sec-fetch-mode": "cors" }))).toBe(
      false,
    );
    // So does a web Origin alone.
    expect(
      isAppClaim(new Headers({ ...APP, origin: "https://metrifitness.com" })),
    ).toBe(false);
  });
});

describe("signUpRateRule", () => {
  const rule = signUpRateRule({
    web: { window: 3600, max: 3 },
    app: { window: 21600, max: 3 },
  });
  const req = (headers: Record<string, string>) =>
    new Request("https://metrifitness.com/api/auth/sign-up/email", {
      method: "POST",
      headers,
    });

  it("gives a sign-up that claims the app the app's tighter rule", () => {
    expect(rule(req(APP))).toEqual({ window: 21600, max: 3 });
  });

  it("gives everything else the web rule", () => {
    expect(rule(req(BROWSER))).toEqual({ window: 3600, max: 3 });
    expect(rule(req({ ...APP, ...BROWSER }))).toEqual({
      window: 3600,
      max: 3,
    });
  });
});
