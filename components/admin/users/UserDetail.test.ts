import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { UserDetail } from "@/components/admin/users/UserDetail";
import {
  UserDetailSkeleton,
  UsersListSkeleton,
} from "@/components/skeletons/AdminUsersSkeleton";
import type { AdminUserDetail } from "@/lib/lists/user-detail";
import { classifyUserAgent } from "@/lib/lists/user-agent";
import { userSignals } from "@/lib/lists/user-facts";

/**
 * A user's page renders from a full read and from an empty one, says what
 * the data can't, and keeps its skeletons' section titles in step. The page
 * itself needs a signed-in admin, so this is where its markup is checked.
 */

const facts = {
  emailVerified: true,
  providers: ["credential", "google"],
  sessions: 2,
  sharedIpAccounts: 1,
  scriptClient: true,
  burstSize: 3,
};

const FULL: AdminUserDetail = {
  user: {
    id: "u1",
    name: "Linus",
    email: "linus@example.com",
    image: null,
    role: "admin",
    plan: "premium",
    emailVerified: true,
    createdAt: "2026-11-13T12:00:00.000Z",
    methods: ["email", "google"],
    firstSignInAt: "2026-11-13T12:20:00.000Z",
    minutesToSignIn: 20,
    lastSeenAt: "2026-11-15T12:00:00.000Z",
    sessions: 2,
    ips: 2,
    sharedIpAccounts: 1,
    clients: [],
    activity: {
      profile: true,
      calculations: 3,
      quizzes: 0,
      roadmap: true,
      favorites: 0,
      syncedRows: 4,
    },
    signals: userSignals(facts),
  },
  sessions: [
    {
      id: "s2",
      ip: "192.0.2.1",
      userAgent: "curl/8.7.1",
      client: classifyUserAgent("curl/8.7.1"),
      createdAt: "2026-11-15T12:00:00.000Z",
      lastSeenAt: "2026-11-15T12:00:00.000Z",
      expiresAt: "2026-11-22T12:00:00.000Z",
      expired: true,
    },
    {
      id: "s1",
      ip: "203.0.113.5",
      userAgent: "okhttp/4.12.0",
      client: classifyUserAgent("okhttp/4.12.0"),
      createdAt: "2026-11-13T12:20:00.000Z",
      lastSeenAt: "2026-11-14T12:20:00.000Z",
      expiresAt: "2099-01-01T00:00:00.000Z",
      expired: false,
    },
  ],
  accounts: [
    {
      provider: "credential",
      method: "email",
      createdAt: "2026-11-13T12:00:00.000Z",
      updatedAt: "2026-11-13T12:00:00.000Z",
      hasPassword: true,
    },
  ],
  pendingLinks: [
    {
      kind: "reset",
      createdAt: "2026-11-15T12:05:00.000Z",
      expiresAt: "2099-01-01T00:00:00.000Z",
      expired: false,
    },
  ],
  sharedWith: [
    {
      id: "ada",
      email: "ada@example.com",
      name: "Ada",
      createdAt: "2026-11-12T12:00:00.000Z",
      ips: ["203.0.113.5"],
    },
  ],
  burstPeers: [
    {
      id: "b1",
      email: "b1@example.com",
      name: "",
      createdAt: "2026-11-13T12:02:00.000Z",
      ips: [],
    },
  ],
  profileUpdatedAt: "2026-11-14T00:00:00.000Z",
  lastCalculationAt: "2026-11-14T00:00:00.000Z",
  lastQuizAt: null,
  roadmapUpdatedAt: "2026-11-14T00:00:00.000Z",
  syncedTables: [{ table: "workouts", rows: 4 }],
};

const EMPTY: AdminUserDetail = {
  ...FULL,
  user: {
    ...FULL.user,
    role: "user",
    plan: "free",
    emailVerified: false,
    methods: ["email"],
    firstSignInAt: null,
    minutesToSignIn: null,
    lastSeenAt: null,
    sessions: 0,
    ips: 0,
    sharedIpAccounts: 0,
    signals: userSignals({
      ...facts,
      emailVerified: false,
      providers: ["credential"],
      sessions: 0,
      sharedIpAccounts: 0,
      scriptClient: false,
      burstSize: 1,
    }),
    activity: {
      profile: false,
      calculations: 0,
      quizzes: 0,
      roadmap: false,
      favorites: 0,
      syncedRows: 0,
    },
  },
  sessions: [],
  accounts: [],
  pendingLinks: [],
  sharedWith: [],
  burstPeers: [],
  profileUpdatedAt: null,
  lastCalculationAt: null,
  roadmapUpdatedAt: null,
  syncedTables: [],
};

const render = (detail: AdminUserDetail) =>
  renderToStaticMarkup(createElement(UserDetail, { detail }));

describe("UserDetail", () => {
  it("shows the whole account", () => {
    const html = render(FULL);
    for (const text of [
      "Shares an IP with 1 account",
      "Script client",
      "Joined in a burst",
      "curl",
      "Android app",
      "Password set",
      "Password reset",
      "Expired",
      "Shared",
      "workouts 4",
      "20 min after joining",
      'href="/admin/users/ada"',
      'href="/admin/users/b1"',
    ])
      expect(html, text).toContain(text);
    // A nameless peer reads by its email, once.
    expect(html.split("b1@example.com")).toHaveLength(2);
    // Every signal's hint is printed, not only in a tooltip.
    for (const s of FULL.user.signals)
      expect(html).toContain(s.hint.replaceAll("'", "&#x27;"));
  });

  it("says plainly what an empty account lacks", () => {
    const html = render(EMPTY);
    for (const text of [
      "Email only, unverified",
      "monthly cleanup",
      "No session on record",
      "No sign-in method on record",
      "No reset or deletion link pending",
      "No other account has signed in from these addresses",
      "Unverified",
    ])
      expect(html, text).toContain(text);
  });
});

describe("users skeletons", () => {
  it("print the detail page's real section titles", () => {
    const html = renderToStaticMarkup(createElement(UserDetailSkeleton));
    for (const title of ["Signals", "Activity", "Sessions"])
      expect(html).toContain(`>${title}</h2>`);
  });

  it("draw both the table and the cards, one per width", () => {
    const html = renderToStaticMarkup(createElement(UsersListSkeleton));
    expect(html).toContain("hidden overflow-hidden");
    expect(html).toContain("lg:hidden");
  });
});
