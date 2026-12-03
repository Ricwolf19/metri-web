import { describe, expect, it } from "vitest";

import {
  classifyUserAgent,
  SCRIPT_AGENTS,
  scriptAgent,
  summarizeClients,
} from "./user-agent";

const kindAndLabel = (ua: string | null) => {
  const { kind, label, os } = classifyUserAgent(ua);
  return [kind, label, os];
};

describe("classifyUserAgent", () => {
  it.each([
    ["okhttp/4.12.0", "android-app", "Android app", null],
    ["Metri/34 CFNetwork/1498.700.2 Darwin/24.6.0", "ios-app", "iOS app", null],
    ["Expo/2.32.0 CFNetwork/1568 Darwin/24.1.0", "ios-app", "iOS app", null],
  ])("reads the app: %s", (ua, kind, label, os) => {
    expect(kindAndLabel(ua)).toEqual([kind, label, os]);
  });

  it.each([
    [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Chrome",
      "macOS",
    ],
    [
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
      "Chrome",
      "Android",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
      "Safari",
      "iOS",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1",
      "Chrome",
      "iOS",
    ],
    [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
      "Edge",
      "Windows",
    ],
    [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
      "Firefox",
      "Windows",
    ],
    [
      "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
      "Samsung Internet",
      "Android",
    ],
    [
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/115.0.0.0",
      "Opera",
      "Linux",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 341.0.0.29.92",
      "Instagram",
      "iOS",
    ],
    ["Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)", "Browser", "ChromeOS"],
  ])("names the browser: %s", (ua, label, os) => {
    expect(kindAndLabel(ua)).toEqual(["browser", label, os]);
  });

  it.each([
    ["curl/8.7.1", "curl"],
    ["python-requests/2.32.3", "Python"],
    ["Python-urllib/3.12", "Python"],
    ["python-httpx/0.27.0", "Python"],
    [
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
      "Headless Chrome",
    ],
    ["node-fetch/1.0 (+https://github.com/bitinn/node-fetch)", "node-fetch"],
    ["node", "Node"],
    ["undici", "Node"],
    ["axios/1.7.9", "axios"],
    ["Go-http-client/2.0", "Go"],
    ["Java-http-client/21.0.1", "Java"],
    ["Wget/1.24.5", "Wget"],
    ["PostmanRuntime/7.42.0", "Postman"],
    ["Bun/1.1.38", "Bun"],
    [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Crawler",
    ],
  ])("calls out a script: %s", (ua, label) => {
    expect(kindAndLabel(ua)).toEqual(["script", label, null]);
  });

  it("never reads a headless browser as the browser it imitates", () => {
    expect(
      classifyUserAgent(
        "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36",
      ).kind,
    ).toBe("script");
  });

  it("matches the exact tokens whole", () => {
    expect(classifyUserAgent("nodejs-app/1.0").kind).not.toBe("script");
    expect(classifyUserAgent("Ruby").kind).toBe("script");
    expect(classifyUserAgent("RubyMine/2024").kind).not.toBe("script");
  });

  it("says when there is no agent, or names one it doesn't know", () => {
    expect(kindAndLabel(null)).toEqual(["unknown", "No user agent", null]);
    expect(kindAndLabel("   ")).toEqual(["unknown", "No user agent", null]);
    expect(kindAndLabel("Dalvik/2.1.0 (Linux; U; Android 14)")).toEqual([
      "unknown",
      "Dalvik",
      null,
    ]);
    expect(kindAndLabel("(╯°□°)╯")).toEqual(["unknown", "Unknown", null]);
  });
});

describe("SCRIPT_AGENTS", () => {
  it("holds only tokens safe to inline as SQL literals", () => {
    for (const { token } of SCRIPT_AGENTS)
      expect(token, token).toMatch(/^[a-z0-9./ -]+$/);
  });

  it("is what scriptAgent and the classifier agree on", () => {
    for (const rule of SCRIPT_AGENTS) {
      const ua = rule.exact ? rule.token : `x ${rule.token} y`;
      expect(scriptAgent(ua)?.label, ua).toBe(rule.label);
      expect(classifyUserAgent(ua).kind, ua).toBe("script");
    }
  });
});

describe("summarizeClients", () => {
  it("keeps each client once, in the order seen", () => {
    expect(
      summarizeClients([
        "curl/8.7.1",
        "okhttp/4.12.0",
        "curl/7.0",
        "okhttp/4.9.0",
        null,
      ]).map((c) => c.label),
    ).toEqual(["curl", "Android app", "No user agent"]);
  });
});
