import { describe, expect, it } from "vitest";

import { USER_EXPORT_FIELDS, USER_EXPORT_GROUPS } from "./user-export";
import type { AdminUserRow } from "./user-facts";

const ROW: AdminUserRow = {
  id: "u1",
  name: "Grace Hopper",
  email: "grace@example.com",
  image: null,
  role: "user",
  plan: "premium",
  emailVerified: true,
  createdAt: "2026-11-01T10:00:00.000Z",
  methods: ["email", "google"],
  firstSignInAt: "2026-11-01T10:03:00.000Z",
  minutesToSignIn: 3,
  lastSeenAt: "2026-11-30T21:00:00.000Z",
  sessions: 2,
  ips: 1,
  sharedIpAccounts: 3,
  clients: [
    { kind: "android-app", label: "Android app", os: null },
    { kind: "browser", label: "Chrome", os: "macOS" },
  ],
  activity: {
    profile: true,
    calculations: 12,
    quizzes: 0,
    roadmap: false,
    favorites: 2,
    syncedRows: 340,
  },
  signals: [
    { id: "shared_ip", label: "Shares an IP with 3 accounts", hint: "…" },
  ],
};

/** A field's cell as listkit reads it: `value`, else the row at `key`. */
const cell = (key: string) => {
  const f = USER_EXPORT_FIELDS.find((x) => x.key === key)!;
  return f.value ? f.value(ROW) : (ROW as Record<string, unknown>)[f.key];
};

describe("users CSV", () => {
  it("files every field under a declared group, once", () => {
    const groups = new Set(USER_EXPORT_GROUPS.map((g) => g.id));
    const keys = USER_EXPORT_FIELDS.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const f of USER_EXPORT_FIELDS) expect(groups.has(f.group!)).toBe(true);
  });

  it("reads a plain value for every field", () => {
    const plain = (v: unknown): boolean =>
      v === null ||
      ["string", "number", "boolean"].includes(typeof v) ||
      (Array.isArray(v) && v.every(plain));
    for (const { key } of USER_EXPORT_FIELDS)
      expect(plain(cell(key)), key).toBe(true);
  });

  it("spells out the nested facts", () => {
    expect(cell("methods")).toEqual(["Email", "Google"]);
    expect(cell("clients")).toEqual(["Android app", "Chrome"]);
    expect(cell("calculations")).toBe(12);
    expect(cell("roadmap")).toBe(false);
    expect(cell("signals")).toEqual(["Shares an IP with 3 accounts"]);
    expect(cell("signalIds")).toEqual(["shared_ip"]);
    expect(cell("createdAt")).toBe("2026-11-01T10:00:00.000Z");
  });
});
