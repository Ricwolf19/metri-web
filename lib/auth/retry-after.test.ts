import { describe, expect, it } from "vitest";

import { carryRetryAfter } from "./retry-after";

/** Better Auth's 429, as `rateLimitResponse` in better-auth 1.6 builds it. */
const limited = (retryAfter: string | null) =>
  new Response(
    JSON.stringify({ message: "Too many requests. Please try again later." }),
    {
      status: 429,
      statusText: "Too Many Requests",
      headers: retryAfter === null ? {} : { "X-Retry-After": retryAfter },
    },
  );

describe("carryRetryAfter", () => {
  it("copies the header's wait into the body the forms read", async () => {
    const res = await carryRetryAfter(limited("240"));
    expect(res?.status).toBe(429);
    expect(await res?.json()).toEqual({
      message: "Too many requests. Please try again later.",
      retryAfter: 240,
    });
  });

  it.each([null, "", "soon", "0"])(
    "leaves a 429 alone without a usable wait (%s)",
    async (header) => {
      expect(await carryRetryAfter(limited(header))).toBeUndefined();
    },
  );

  it("leaves every other answer alone", async () => {
    const res = new Response("{}", {
      status: 401,
      headers: { "X-Retry-After": "60" },
    });
    expect(await carryRetryAfter(res)).toBeUndefined();
  });

  it("copes with a 429 whose body isn't JSON", async () => {
    const res = new Response("Too Many Requests", {
      status: 429,
      headers: { "X-Retry-After": "30" },
    });
    expect(await (await carryRetryAfter(res))?.json()).toEqual({
      retryAfter: 30,
    });
  });
});
