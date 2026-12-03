import { describe, expect, it } from "vitest";

import {
  activityItems,
  formatSpan,
  isEmailOnly,
  methodsOf,
  minutesBetween,
  SIGNAL_IDS,
  timeAgo,
  type UserFacts,
  userSignals,
} from "./user-facts";

const REAL: UserFacts = {
  emailVerified: true,
  providers: ["google"],
  sessions: 3,
  sharedIpAccounts: 0,
  scriptClient: false,
  burstSize: 1,
};

const ids = (facts: Partial<UserFacts>) =>
  userSignals({ ...REAL, ...facts }).map((s) => s.id);

describe("methodsOf", () => {
  it("names each provider once, in a fixed order", () => {
    expect(methodsOf(["github", "credential", "google"])).toEqual([
      "email",
      "google",
      "github",
    ]);
    expect(methodsOf(["credential", "credential"])).toEqual(["email"]);
    expect(methodsOf(["apple"])).toEqual([]);
  });

  it("knows an email-only account", () => {
    expect(isEmailOnly(["credential"])).toBe(true);
    expect(isEmailOnly(["credential", "google"])).toBe(false);
    expect(isEmailOnly([])).toBe(false);
  });
});

describe("userSignals", () => {
  it("raises nothing for an ordinary account", () => {
    expect(userSignals(REAL)).toEqual([]);
  });

  it("notices an account that never signed in", () => {
    expect(ids({ sessions: 0 })).toEqual(["no_sign_in"]);
  });

  it("says email only, unverified once, without 'no sign-in' on top", () => {
    expect(
      ids({ emailVerified: false, providers: ["credential"], sessions: 0 }),
    ).toEqual(["email_unverified"]);
    // Unverified but with Google linked: not email-only.
    expect(
      ids({ emailVerified: false, providers: ["credential", "google"] }),
    ).toEqual([]);
  });

  it("mentions the purge on the email-only signal", () => {
    const [signal] = userSignals({
      ...REAL,
      emailVerified: false,
      providers: ["credential"],
    });
    expect(signal?.hint).toMatch(/monthly cleanup/);
  });

  it("counts the accounts on a shared IP", () => {
    expect(
      userSignals({ ...REAL, sharedIpAccounts: 1 }).map((s) => s.label),
    ).toEqual(["Shares an IP with 1 account"]);
    expect(
      userSignals({ ...REAL, sharedIpAccounts: 3 }).map((s) => s.label),
    ).toEqual(["Shares an IP with 3 accounts"]);
  });

  it("flags a script client and a burst of three or more", () => {
    expect(ids({ scriptClient: true })).toEqual(["script_client"]);
    expect(ids({ burstSize: 2 })).toEqual([]);
    expect(ids({ burstSize: 3 })).toEqual(["burst"]);
  });

  it("lists every signal in one order", () => {
    expect(
      ids({
        sessions: 0,
        sharedIpAccounts: 2,
        scriptClient: true,
        burstSize: 4,
      }),
    ).toEqual(["no_sign_in", "shared_ip", "script_client", "burst"]);
    expect(SIGNAL_IDS).toHaveLength(5);
  });

  it("words every signal as a hint, never a verdict", () => {
    const all = [
      ...userSignals({
        ...REAL,
        sessions: 0,
        sharedIpAccounts: 2,
        scriptClient: true,
        burstSize: 4,
      }),
      ...userSignals({
        ...REAL,
        emailVerified: false,
        providers: ["credential"],
      }),
    ];
    expect(all).toHaveLength(5);
    for (const { label, hint } of all) {
      expect(`${label} ${hint}`).not.toMatch(/\b(bot|fake|spam|fraud)\b/i);
      expect(hint).toMatch(/\.$/);
    }
  });
});

describe("activityItems", () => {
  it("lists only what's there", () => {
    expect(
      activityItems({
        profile: true,
        calculations: 12,
        quizzes: 1,
        roadmap: true,
        favorites: 0,
        syncedRows: 1340,
      }),
    ).toEqual(["Profile", "12 calcs", "1 quiz", "Roadmap", "1,340 synced"]);
    expect(
      activityItems({
        profile: false,
        calculations: 0,
        quizzes: 0,
        roadmap: false,
        favorites: 0,
        syncedRows: 0,
      }),
    ).toEqual([]);
  });
});

describe("time", () => {
  it("measures whole minutes, never negative", () => {
    expect(minutesBetween("2026-11-01T10:00:00Z", "2026-11-01T10:00:59Z")).toBe(
      0,
    );
    expect(minutesBetween("2026-11-01T10:00:00Z", "2026-11-01T10:12:30Z")).toBe(
      12,
    );
    expect(minutesBetween("2026-11-01T10:00:00Z", "2026-11-01T09:00:00Z")).toBe(
      0,
    );
  });

  it("prints a span short", () => {
    expect(formatSpan(0)).toBe("under a minute");
    expect(formatSpan(12)).toBe("12 min");
    expect(formatSpan(150)).toBe("2 h");
    expect(formatSpan(60 * 24 * 5)).toBe("5 d");
  });

  it("says how long ago", () => {
    const now = Date.parse("2026-12-03T12:00:00Z");
    expect(timeAgo("2026-12-03T11:59:30Z", now)).toBe("just now");
    expect(timeAgo("2026-12-03T09:00:00Z", now)).toBe("3 h ago");
    expect(timeAgo("2026-11-01T12:00:00Z", now)).toBe("32 d ago");
  });
});
