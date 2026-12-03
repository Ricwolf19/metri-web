import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { ListQuery } from "listkit";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { listAdminUsers } from "@/app/admin/users/actions";

import { classifyUserAgent } from "./user-agent";
import { readAdminUserDetail } from "./user-detail";
import { type AdminUserRow, SIGNAL_IDS, type SignalId } from "./user-facts";
import { scriptAgentSql } from "./users-sql";

/**
 * The admin users list and a user's page against a real Postgres (PGlite,
 * in-memory, every committed migration applied), so the LATERAL aggregates,
 * the filter and sort whitelists and the detail's JSON run as they do on
 * Neon. Both readers swallow a SQL error (an empty page, `failed`), so a
 * broken query would otherwise pass as "no users". The SQL twins of the
 * signals and of the script-agent test are held to their TS originals here.
 */

const pg = vi.hoisted(() => ({
  query: null as
    | null
    | ((text: string, params?: unknown[]) => Promise<{ rows: unknown[] }>),
  warnings: [] as unknown[],
}));

vi.mock("@/lib/lists/pool", async () => {
  const { PGlite } = await import("@electric-sql/pglite");
  const client = new PGlite();
  const root = process.cwd();
  const journal = JSON.parse(
    readFileSync(join(root, "drizzle/migrations/meta/_journal.json"), "utf8"),
  ) as { entries: { tag: string }[] };
  for (const { tag } of journal.entries)
    await client.exec(
      readFileSync(join(root, `drizzle/migrations/${tag}.sql`), "utf8"),
    );
  pg.query = async (text, params = []) => {
    const result = await client.query(text, params);
    return { rows: result.rows };
  };
  return { listPool: { query: (t: string, p?: unknown[]) => pg.query!(t, p) } };
});

vi.mock("@/lib/admin/actor", () => ({
  requireAdminActor: async () => ({ ok: true, adminId: "admin" }),
}));

vi.mock("@/lib/log/logger", () => ({
  event: {
    info: () => undefined,
    warn: (...args: unknown[]) => pg.warnings.push(args),
    error: (...args: unknown[]) => pg.warnings.push(args),
  },
}));

const sql = (text: string, params: unknown[] = []) => pg.query!(text, params);

const ANDROID = "okhttp/4.12.0";
const IOS = "Metri/34 CFNetwork/1498.700.2 Darwin/24.6.0";
const CHROME_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const FIREFOX =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0";
const CURL = "curl/8.7.1";

const user = (
  id: string,
  createdAt: string,
  { verified = true, role = "user", plan = "free", name = id } = {},
) =>
  sql(
    `insert into "user" (id, name, email, email_verified, role, plan, created_at, updated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $7)`,
    [id, name, `${id}@example.com`, verified, role, plan, createdAt],
  );

const account = (userId: string, provider: string, createdAt: string) =>
  sql(
    `insert into account (id, account_id, provider_id, user_id, password, access_token, created_at, updated_at)
     values ($1, $2, $3, $4, $5, $6, $7, $7)`,
    [
      `acc-${userId}-${provider}`,
      provider === "credential" ? userId : `sub-${userId}`,
      provider,
      userId,
      provider === "credential" ? "scrypt-hash-secret" : null,
      provider === "credential" ? null : "oauth-access-secret",
      createdAt,
    ],
  );

let sessionCount = 0;
const session = (
  userId: string,
  createdAt: string,
  ip: string | null,
  agent: string | null,
  updatedAt = createdAt,
) =>
  sql(
    `insert into session (id, expires_at, token, ip_address, user_agent, user_id, created_at, updated_at)
     values ($1, $2::timestamp + interval '7 days', $3, $4, $5, $6, $2, $7)`,
    [
      `ses-${++sessionCount}`,
      createdAt,
      `session-token-secret-${sessionCount}`,
      ip,
      agent,
      userId,
      updatedAt,
    ],
  );

beforeAll(async () => {
  await import("@/lib/lists/pool");

  // A real person: Google, the Android app and Chrome on one home IP, and
  // something in every app table.
  await user("grace", "2026-11-01T10:00:00Z", { name: "Grace Hopper" });
  await account("grace", "google", "2026-11-01T10:00:00Z");
  await session("grace", "2026-11-01T10:00:30Z", "198.51.100.7", ANDROID);
  await session(
    "grace",
    "2026-11-05T08:00:00Z",
    "198.51.100.7",
    CHROME_MAC,
    "2026-11-30T21:00:00Z",
  );
  await sql(
    `insert into user_profile (id, body_weight_kg, sex) values ('grace', 61.5, 'female')`,
  );
  for (const n of [1, 2, 3])
    await sql(
      `insert into calculation_log (id, user_id, calculator_type, inputs, results, created_at)
       values ($1, 'grace', 'bmi', '{}', '{}', $2)`,
      [`calc-${n}`, `2026-11-0${n + 1}T12:00:00Z`],
    );
  await sql(
    `insert into quiz_attempt (id, user_id, scores, asked, created_at)
     values ('quiz-1', 'grace', '{}', 10, '2026-11-03T12:00:00Z')`,
  );
  await sql(
    `insert into roadmap (user_id, answers, started_at, done, history, updated_at)
     values ('grace', '{}', '2026-11-04T12:00:00Z', '[]', '[]', '2026-11-06T12:00:00Z')`,
  );
  for (const item of ["bmi", "tdee"])
    await sql(
      `insert into favorite (id, user_id, item_type, item_id) values ($1, 'grace', 'calculator', $1)`,
      [item],
    );
  for (const [table, row, deleted] of [
    ["workouts", "w1", false],
    ["workouts", "w2", false],
    ["workouts", "w3", false],
    ["body_metrics", "m1", false],
    ["body_metrics", "m2", true],
  ] as const)
    await sql(
      `insert into sync_row (user_id, table_name, row_id, data, deleted, updated_at)
       values ('grace', $1, $2, '{}', $3, '2026-11-10T00:00:00Z')`,
      [table, row, deleted],
    );

  // An email sign-up that never confirmed its address (so never signed in),
  // and an empty profile row, which isn't a profile.
  await user("ghost", "2026-11-10T09:00:00Z", { verified: false });
  await account("ghost", "credential", "2026-11-10T09:00:00Z");
  await sql(`insert into user_profile (id) values ('ghost')`);

  // A verified account nobody has a session for.
  await user("quiet", "2026-11-11T09:00:00Z");
  await account("quiet", "credential", "2026-11-11T09:00:00Z");

  // Two accounts on one IP; the second also scripted the API and asked for
  // a password reset.
  await user("ada", "2026-11-12T12:00:00Z", { role: "admin" });
  await account("ada", "github", "2026-11-12T12:00:00Z");
  await session("ada", "2026-11-12T12:01:00Z", "203.0.113.5", FIREFOX);
  await user("linus", "2026-11-13T12:00:00Z", { plan: "premium" });
  await account("linus", "credential", "2026-11-13T12:00:00Z");
  await account("linus", "google", "2026-11-14T12:00:00Z");
  await session("linus", "2026-11-13T12:20:00Z", "203.0.113.5", IOS);
  await session("linus", "2026-11-15T12:00:00Z", "192.0.2.1", CURL);
  await sql(
    `insert into verification (id, identifier, value, expires_at, created_at, updated_at)
     values ('v1', 'reset-password:reset-token-secret', 'linus', '2099-01-01T00:00:00Z', '2026-11-15T12:05:00Z', '2026-11-15T12:05:00Z'),
            ('v2', 'reset-password:old-token-secret', 'linus', '2026-11-14T13:00:00Z', '2026-11-14T12:00:00Z', '2026-11-14T12:00:00Z'),
            ('v3', 'oauth-state-xyz', '{"callbackURL":"/"}', '2099-01-01T00:00:00Z', '2026-11-15T12:05:00Z', '2026-11-15T12:05:00Z')`,
  );

  // Three sign-ups inside ten minutes, then one just after.
  for (const [id, at] of [
    ["b1", "2026-11-20T05:00:00Z"],
    ["b2", "2026-11-20T05:03:00Z"],
    ["b3", "2026-11-20T05:09:00Z"],
    ["late", "2026-11-20T05:20:00Z"],
  ] as const) {
    await user(id, at);
    await account(id, "google", at);
    await session(id, at, `10.0.0.${id.length}${id.charCodeAt(1)}`, FIREFOX);
  }
  // A chain nine minutes apart: never three in one ten-minute window.
  for (const [id, at] of [
    ["c1", "2026-11-22T06:00:00Z"],
    ["c2", "2026-11-22T06:09:00Z"],
    ["c3", "2026-11-22T06:18:00Z"],
  ] as const) {
    await user(id, at);
    await account(id, "github", at);
    await session(id, at, `10.1.0.${id.charCodeAt(1)}`, CHROME_MAC);
  }
});

const ALL = 12;

const list = async (query: Partial<ListQuery> = {}) => {
  const result = await listAdminUsers({ page: 1, pageSize: 100, ...query });
  expect(pg.warnings).toEqual([]);
  return result;
};

const filtered = async (id: string, type: string, value: unknown) =>
  (await list({ filters: [{ id, type, value }] as ListQuery["filters"] })).data
    .map((u) => u.id)
    .sort();

const byId = async () =>
  new Map((await list()).data.map((u) => [u.id, u] as const));

const signalIds = (u: AdminUserRow) => u.signals.map((s) => s.id);

describe("admin users list", () => {
  it("lists every user, newest first, in one page", async () => {
    const { data, total } = await list();
    expect(total).toBe(ALL);
    expect(data.map((u) => u.id)).toEqual([
      "c3",
      "c2",
      "c1",
      "late",
      "b3",
      "b2",
      "b1",
      "linus",
      "ada",
      "quiet",
      "ghost",
      "grace",
    ]);
  });

  it("reads a real person's sign-in, clients and usage", async () => {
    const grace = (await byId()).get("grace")!;
    expect(grace).toMatchObject({
      name: "Grace Hopper",
      emailVerified: true,
      methods: ["google"],
      createdAt: "2026-11-01T10:00:00.000Z",
      firstSignInAt: "2026-11-01T10:00:30.000Z",
      minutesToSignIn: 0,
      lastSeenAt: "2026-11-30T21:00:00.000Z",
      sessions: 2,
      ips: 1,
      sharedIpAccounts: 0,
      activity: {
        profile: true,
        calculations: 3,
        quizzes: 1,
        roadmap: true,
        favorites: 2,
        syncedRows: 4,
      },
      signals: [],
    });
    // Most recently seen first.
    expect(grace.clients.map((c) => c.label)).toEqual([
      "Chrome",
      "Android app",
    ]);
  });

  it("raises each signal on the account that earns it, and only there", async () => {
    const users = await byId();
    expect(signalIds(users.get("ghost")!)).toEqual(["email_unverified"]);
    expect(signalIds(users.get("quiet")!)).toEqual(["no_sign_in"]);
    expect(signalIds(users.get("ada")!)).toEqual(["shared_ip"]);
    expect(signalIds(users.get("linus")!)).toEqual([
      "shared_ip",
      "script_client",
    ]);
    expect(users.get("linus")!.signals[0]?.label).toBe(
      "Shares an IP with 1 account",
    );
    for (const id of ["b1", "b2", "b3"])
      expect(signalIds(users.get(id)!), id).toEqual(["burst"]);
    for (const id of ["late", "c1", "c2", "c3", "grace"])
      expect(signalIds(users.get(id)!), id).toEqual([]);
    expect(users.get("ghost")!.activity.profile).toBe(false);
    expect(users.get("linus")!.clients.map((c) => c.label)).toEqual([
      "curl",
      "iOS app",
    ]);
  });

  it("filters through the whitelist", async () => {
    expect(await filtered("verified", "boolean", false)).toEqual(["ghost"]);
    expect(await filtered("method", "multi-select", ["github"])).toEqual([
      "ada",
      "c1",
      "c2",
      "c3",
    ]);
    expect(await filtered("method", "multi-select", ["email"])).toEqual([
      "ghost",
      "linus",
      "quiet",
    ]);
    // An unknown method is dropped, not passed to SQL.
    expect(
      await filtered("method", "multi-select", ["credential'; drop"]),
    ).toHaveLength(ALL);
    expect(await filtered("activity", "boolean", true)).toEqual(["grace"]);
    expect(await filtered("activity", "boolean", false)).toHaveLength(ALL - 1);
    expect(await filtered("role", "select", "admin")).toEqual(["ada"]);
    expect(await filtered("plan", "select", "premium")).toEqual(["linus"]);
    expect(await filtered("signal", "multi-select", ["script_client"])).toEqual(
      ["linus"],
    );
    expect(
      await filtered("signal", "multi-select", ["no_sign_in", "burst"]),
    ).toEqual(["b1", "b2", "b3", "quiet"]);
  });

  it("matches the SQL signals to the ones the page prints", async () => {
    const users = [...(await byId()).values()];
    const withSignals = await filtered("signals", "boolean", true);
    expect(withSignals).toEqual(
      users
        .filter((u) => u.signals.length > 0)
        .map((u) => u.id)
        .sort(),
    );
    expect(await filtered("signals", "boolean", false)).toEqual(
      users
        .filter((u) => u.signals.length === 0)
        .map((u) => u.id)
        .sort(),
    );
    for (const id of SIGNAL_IDS)
      expect(await filtered("signal", "multi-select", [id]), id).toEqual(
        users
          .filter((u) => signalIds(u).includes(id as SignalId))
          .map((u) => u.id)
          .sort(),
      );
  });

  it("searches email, name and IP", async () => {
    const ids = async (search: string) =>
      (await list({ search })).data.map((u) => u.id).sort();
    expect(await ids("203.0.113.5")).toEqual(["ada", "linus"]);
    expect(await ids("hopper")).toEqual(["grace"]);
    expect(await ids("GHOST@example")).toEqual(["ghost"]);
  });

  it("sorts by the aggregates", async () => {
    const first = async (field: string, dir: "asc" | "desc") =>
      (await list({ sort: { field, dir } })).data[0]?.id;
    expect(await first("signals", "desc")).toBe("linus");
    expect(await first("activity", "desc")).toBe("grace");
    expect(await first("lastSeenAt", "desc")).toBe("grace");
    // Two sessions each; the id breaks the tie.
    expect(await first("sessions", "desc")).toBe("linus");
    // No session sorts last either way.
    const seen = (await list({ sort: { field: "lastSeenAt", dir: "asc" } }))
      .data;
    expect(
      seen
        .slice(-2)
        .map((u) => u.id)
        .sort(),
    ).toEqual(["ghost", "quiet"]);
  });

  it("pages and counts the same filtered set", async () => {
    const page = await listAdminUsers({
      page: 2,
      pageSize: 5,
      filters: [{ id: "method", type: "multi-select", value: ["google"] }],
    } as ListQuery);
    expect(page.total).toBe(6);
    expect(page.data.map((u) => u.id)).toEqual(["grace"]);
  });
});

describe("script agents in SQL", () => {
  it("agrees with the classifier on every kind of agent", async () => {
    const agents = [
      ANDROID,
      IOS,
      CHROME_MAC,
      FIREFOX,
      CURL,
      "python-requests/2.32.3",
      "Python-urllib/3.12",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
      "node",
      "node-fetch/1.0 (+https://github.com/bitinn/node-fetch)",
      "axios/1.7.9",
      "Go-http-client/2.0",
      "Bun/1.1.38",
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
      "nodejs-app",
      "",
    ];
    const { rows } = await sql(
      `select a.ua, coalesce(${scriptAgentSql("a.ua")}, false) as script
       from unnest($1::text[]) with ordinality as a(ua, n) order by a.n`,
      [agents],
    );
    expect(
      (rows as { ua: string; script: boolean }[]).map((r) => r.script),
    ).toEqual(agents.map((ua) => classifyUserAgent(ua).kind === "script"));
  });
});

describe("admin user detail", () => {
  const read = async (id: string) => {
    const result = await readAdminUserDetail(id);
    expect(pg.warnings).toEqual([]);
    if (result.status !== "ok") throw new Error(`${id}: ${result.status}`);
    return result.detail;
  };

  it("holds every session, linked account and activity date", async () => {
    const detail = await read("grace");
    expect(detail.user.signals).toEqual([]);
    expect(
      detail.sessions.map((s) => [s.ip, s.client.label, s.client.os]),
    ).toEqual([
      ["198.51.100.7", "Chrome", "macOS"],
      ["198.51.100.7", "Android app", null],
    ]);
    expect(detail.sessions[0]).toMatchObject({
      createdAt: "2026-11-05T08:00:00.000Z",
      lastSeenAt: "2026-11-30T21:00:00.000Z",
      expiresAt: "2026-11-12T08:00:00.000Z",
      expired: true,
    });
    expect(detail.accounts).toEqual([
      {
        provider: "google",
        method: "google",
        createdAt: "2026-11-01T10:00:00.000Z",
        updatedAt: "2026-11-01T10:00:00.000Z",
        hasPassword: false,
      },
    ]);
    expect(detail).toMatchObject({
      pendingLinks: [],
      sharedWith: [],
      burstPeers: [],
      lastCalculationAt: "2026-11-04T12:00:00.000Z",
      lastQuizAt: "2026-11-03T12:00:00.000Z",
      roadmapUpdatedAt: "2026-11-06T12:00:00.000Z",
      syncedTables: [
        { table: "workouts", rows: 3 },
        { table: "body_metrics", rows: 1 },
      ],
    });
    expect(detail.profileUpdatedAt).toMatch(/^\d{4}-\d\d-\d\dT.*Z$/);
  });

  it("names the accounts on a shared IP and the pending reset link", async () => {
    const detail = await read("linus");
    expect(detail.sharedWith).toEqual([
      {
        id: "ada",
        email: "ada@example.com",
        name: "ada",
        createdAt: "2026-11-12T12:00:00.000Z",
        ips: ["203.0.113.5"],
      },
    ]);
    expect(detail.pendingLinks).toEqual([
      {
        kind: "reset",
        createdAt: "2026-11-15T12:05:00.000Z",
        expiresAt: "2099-01-01T00:00:00.000Z",
        expired: false,
      },
      {
        kind: "reset",
        createdAt: "2026-11-14T12:00:00.000Z",
        expiresAt: "2026-11-14T13:00:00.000Z",
        expired: true,
      },
    ]);
    expect(detail.accounts.map((a) => [a.method, a.hasPassword])).toEqual([
      ["email", true],
      ["google", false],
    ]);
    expect(detail.sessions.map((s) => s.client.kind)).toEqual([
      "script",
      "ios-app",
    ]);
  });

  it("lists the other sign-ups in a burst", async () => {
    expect((await read("b2")).burstPeers.map((p) => p.id)).toEqual([
      "b1",
      "b3",
    ]);
    expect((await read("c2")).burstPeers).toEqual([]);
  });

  it("never carries a token, an identifier or a password hash", async () => {
    const text = JSON.stringify([await read("linus"), await read("ghost")]);
    for (const secret of [
      "session-token-secret",
      "reset-token-secret",
      "old-token-secret",
      "scrypt-hash-secret",
      "oauth-access-secret",
    ])
      expect(text).not.toContain(secret);
  });

  it("answers missing for an unknown or malformed id", async () => {
    expect(await readAdminUserDetail("nobody")).toEqual({ status: "missing" });
    expect(await readAdminUserDetail("../etc")).toEqual({ status: "missing" });
    expect(await readAdminUserDetail("")).toEqual({ status: "missing" });
  });
});
