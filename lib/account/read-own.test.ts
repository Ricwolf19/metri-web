import { afterEach, describe, expect, it, vi } from "vitest";

import { readOwn } from "./read-own";

/**
 * `readOwn` is how a page reads account data on load, so it must never
 * reject: a rejection there is an unhandled error in the visitor's browser
 * (Sentry METRI-WEB-B, a server action answered with 405).
 */

const stubFetch = (impl: () => Promise<Response>) => {
  const fetchMock = vi.fn<typeof fetch>(impl);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("readOwn", () => {
  it("returns the JSON body of a 2xx answer", async () => {
    stubFetch(async () => Response.json({ weightKg: 80 }));
    await expect(readOwn("/api/me/calc-facts")).resolves.toEqual({
      weightKg: 80,
    });
  });

  it("asks with a same-origin GET that no cache may answer", async () => {
    const fetchMock = stubFetch(async () => Response.json(null));
    const controller = new AbortController();
    await readOwn("/api/me/roadmap", controller.signal);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/me/roadmap");
    expect(init?.method ?? "GET").toBe("GET");
    expect(init?.credentials).toBe("same-origin");
    expect(init?.cache).toBe("no-store");
    expect(init?.signal).toBe(controller.signal);
  });

  it("resolves to null on a non-2xx answer, like the 405 in METRI-WEB-B", async () => {
    stubFetch(
      async () =>
        new Response("Method Not Allowed", {
          status: 405,
          headers: { Allow: "GET, HEAD" },
        }),
    );
    await expect(readOwn("/api/me/calc-facts")).resolves.toBeNull();
  });

  it("resolves to null when the request itself fails or is aborted", async () => {
    stubFetch(async () => {
      throw new TypeError("Load failed");
    });
    await expect(readOwn("/api/me/favorites")).resolves.toBeNull();

    stubFetch(async () => {
      throw new DOMException("The operation was aborted.", "AbortError");
    });
    await expect(readOwn("/api/me/favorites")).resolves.toBeNull();
  });

  it("resolves to null when the body isn't JSON", async () => {
    stubFetch(
      async () =>
        new Response("<!doctype html><title>Proxy</title>", {
          headers: { "content-type": "text/html" },
        }),
    );
    await expect(readOwn("/api/me/roadmap")).resolves.toBeNull();
  });
});
