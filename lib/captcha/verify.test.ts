import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { verifyRecaptcha } from "./verify";

/** Google's siteverify answer for one call. */
const answer = (body: Record<string, unknown>, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status }));

beforeEach(() => {
  vi.stubEnv("RECAPTCHA_SECRET_KEY", "secret");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("verifyRecaptcha", () => {
  it("passes a good score", async () => {
    vi.stubGlobal("fetch", answer({ success: true, score: 0.9 }));
    expect(await verifyRecaptcha("t")).toEqual({ ok: true });
  });

  it("refuses a missing token without calling Google", async () => {
    const fetch = answer({ success: true, score: 0.9 });
    vi.stubGlobal("fetch", fetch);
    expect(await verifyRecaptcha(null)).toEqual({
      ok: false,
      reason: "missing_token",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("refuses a low score", async () => {
    vi.stubGlobal("fetch", answer({ success: true, score: 0.1 }));
    expect(await verifyRecaptcha("t")).toMatchObject({
      ok: false,
      reason: "low_score",
    });
  });

  it("refuses a token minted for another action when one is expected", async () => {
    vi.stubGlobal(
      "fetch",
      answer({ success: true, score: 0.9, action: "contact" }),
    );
    expect(await verifyRecaptcha("t", { expectedAction: "signup" })).toEqual({
      ok: false,
      reason: "wrong_action",
    });
    // Without an expected action (the contact form today), it still passes.
    expect(await verifyRecaptcha("t")).toEqual({ ok: true });
  });

  it("accepts the expected action", async () => {
    vi.stubGlobal(
      "fetch",
      answer({ success: true, score: 0.9, action: "signup" }),
    );
    expect(await verifyRecaptcha("t", { expectedAction: "signup" })).toEqual({
      ok: true,
    });
  });

  it("never throws: a network failure or a Google error is verify_failed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    );
    expect(await verifyRecaptcha("t")).toEqual({
      ok: false,
      reason: "verify_failed",
    });

    vi.stubGlobal("fetch", answer({}, 500));
    expect(await verifyRecaptcha("t")).toEqual({
      ok: false,
      reason: "verify_failed",
    });
  });

  it("lets everything through when no secret is configured (local dev)", async () => {
    vi.stubEnv("RECAPTCHA_SECRET_KEY", "");
    expect(await verifyRecaptcha(null)).toEqual({ ok: true });
  });
});
