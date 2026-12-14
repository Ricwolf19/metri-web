import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";

import { LOCALE_COOKIE } from "@/lib/i18n/config";
import { ROUTES } from "@/lib/i18n/routes";
import { siteUrl } from "@/lib/utils";

import { config, proxy } from "./proxy";

const CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

/** User agents that must always get the page at the URL they asked for. */
const CRAWLERS = {
  googlebot:
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.204 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "URL Inspection": "Mozilla/5.0 (compatible; Google-InspectionTool/1.0)",
  bingbot:
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36",
  "Bing preview":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Safari/537.36 Edg/116.0.1938.76 MicrosoftPreview/2.0 +https://aka.ms/MicrosoftPreview",
  applebot:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Safari/605.1.15 (Applebot/0.1; +http://www.apple.com/go/applebot)",
  iMessage:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
  telegram: "TelegramBot (like TwitterBot)",
  whatsapp: "WhatsApp/2.23.20.0",
  facebook: "facebookexternalhit/1.1",
};

/** People's browsers, including in-app ones whose names sit close to a
 * crawler's (the Google and Bing apps): a crawler pattern must not catch them. */
const BROWSERS = {
  "Safari on iPhone":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  "Chrome on Android":
    "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  "Samsung Internet":
    "Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
  Firefox:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
  "Google app":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) GSA/345.0.695551749 Mobile/15E148 Safari/604.1",
  "Bing app":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 BingWeb/6.9.8.1 Mobile/15E148 Safari/604.1",
  "Facebook in-app":
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 [FBAN/FBIOS;FBAV/490.0.0.40.107;FBDV/iPhone15,2;FBSN/iOS;FBSV/18.1;FBLC/es_LA]",
  "Instagram in-app":
    "Mozilla/5.0 (Linux; Android 13; SM-A536E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.39 Mobile Safari/537.36 Instagram 358.0.0.51.97 Android",
};

const visit = (
  path: string,
  { ua = CHROME, lang = "es-MX,es;q=0.9", cookie = "" } = {},
) =>
  proxy(
    new NextRequest(`https://metrifitness.com${path}`, {
      headers: {
        "user-agent": ua,
        "accept-language": lang,
        "sec-fetch-mode": "navigate",
        ...(cookie ? { cookie } : {}),
      },
    }),
  );

describe("proxy", () => {
  it("sends a first-time Spanish-speaking visitor to the ES sibling once", () => {
    const res = visit(ROUTES.bmi.en);
    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location") ?? "").pathname).toBe(
      ROUTES.bmi.es,
    );
    expect(res.cookies.get(LOCALE_COOKIE)?.value).toBe("es");
  });

  it("keeps a visitor who already chose a language where they are", () => {
    const res = visit(ROUTES.bmi.en, { cookie: `${LOCALE_COOKIE}=en` });
    expect(res.headers.get("location")).toBeNull();
  });

  it("never redirects an English or language-less request", () => {
    expect(visit("/", { lang: "en-US,en;q=0.9" }).status).toBe(200);
    expect(visit("/", { lang: "" }).status).toBe(200);
  });

  for (const [name, ua] of Object.entries(BROWSERS)) {
    it(`still redirects a Spanish-speaking person on ${name}`, () => {
      const res = visit(ROUTES.bmi.en, { ua });
      expect(res.status).toBe(307);
      expect(new URL(res.headers.get("location") ?? "").pathname).toBe(
        ROUTES.bmi.es,
      );
    });
  }

  for (const [name, ua] of Object.entries(CRAWLERS)) {
    it(`never redirects ${name}, even with a Spanish Accept-Language`, () => {
      for (const path of ["/", ROUTES.tools.en, ROUTES.bmi.en]) {
        const res = visit(path, { ua });
        expect(res.status).toBe(200);
        expect(res.headers.get("location")).toBeNull();
      }
    });
  }
});

describe("proxy on the old domain", () => {
  const onOldDomain = (
    path: string,
    { method = "GET", mode = "navigate", ua = CHROME } = {},
  ) =>
    proxy(
      new NextRequest(`https://metri.info${path}`, {
        method,
        headers: {
          "user-agent": ua,
          "accept-language": "es-MX,es;q=0.9",
          "sec-fetch-mode": mode,
        },
      }),
    );
  const moved = (path: string) => new URL(path, siteUrl).href;

  it("moves a page for good to the same path on the site's domain", () => {
    const res = onOldDomain("/tools/1rm-calculator?w=80");
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe(
      moved("/tools/1rm-calculator?w=80"),
    );
  });

  it("moves it for crawlers too, which is how search engines learn the move", () => {
    const res = onOldDomain("/es/guias", { ua: CRAWLERS.googlebot });
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe(moved("/es/guias"));
  });

  it("answers a HEAD the same way", () => {
    expect(onOldDomain("/", { method: "HEAD" }).status).toBe(308);
  });

  it("never redirects a fetch or a Server Action", () => {
    expect(onOldDomain("/account", { mode: "cors" }).status).toBe(200);
    expect(
      onOldDomain("/account", {
        method: "POST",
        mode: "same-origin",
      }).headers.get("location"),
    ).toBeNull();
  });
});

describe("which requests start the proxy", () => {
  const runs = (
    path: string,
    {
      host = "metrifitness.com",
      headers = {},
    }: { host?: string; headers?: Record<string, string> } = {},
  ) =>
    unstable_doesMiddlewareMatch({
      config,
      url: `https://${host}${path}`,
      headers,
    });

  it("runs on a page load, here and on the old domain", () => {
    expect(runs(ROUTES.bmi.en)).toBe(true);
    expect(runs("/es")).toBe(true);
    expect(runs("/", { host: "metri.info" })).toBe(true);
  });

  // Each would pass through untouched, yet still be a billed run.
  it("skips the router's navigations and prefetches", () => {
    expect(runs("/docs/tdee?_rsc=a1", { headers: { rsc: "1" } })).toBe(false);
    expect(
      runs("/docs/tdee?_rsc=a1", {
        headers: {
          rsc: "1",
          "next-router-prefetch": "1",
          "next-router-segment-prefetch": "/_tree",
        },
      }),
    ).toBe(false);
  });

  it("skips a Server Action", () => {
    expect(runs("/account", { headers: { "next-action": "7f3a" } })).toBe(
      false,
    );
  });

  it("skips the API, Next's files and anything with an extension", () => {
    for (const path of [
      "/api/auth/get-session",
      "/_next/static/chunks/app.js",
      "/og/calc",
      "/sitemap.xml",
      "/brand/icon-192.png",
    ]) {
      expect(runs(path)).toBe(false);
    }
  });
});
