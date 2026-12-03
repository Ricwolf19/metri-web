import "server-only";

import type { SqlFieldMap } from "listkit/sql";

import { SCRIPT_AGENTS, summarizeClients } from "@/lib/lists/user-agent";
import {
  type AdminUserRow,
  BURST_MIN_SIGNUPS,
  BURST_WINDOW_MINUTES,
  METHOD_PROVIDER,
  methodsOf,
  minutesBetween,
  SIGN_IN_METHODS,
  SIGNAL_IDS,
  type SignalId,
  userSignals,
} from "@/lib/lists/user-facts";
import { isOneOf } from "@/lib/utils";

/**
 * The admin users list's SQL, shared with a user's page (`user-detail.ts`):
 * one `FROM` that joins every per-user aggregate as a LATERAL subquery, so a
 * page of users (and its count) is one statement each, and the filter and
 * sort whitelists over it. Everything inlined here is a code constant; every
 * value from a request goes through listkit's `$n` params (`match` gets its
 * `p`). Never selected: session tokens, verification identifiers, password
 * hashes and OAuth tokens.
 */

/** A `timestamp` column (UTC wall time, how Better Auth and the app tables
 * store it) as ISO-8601 with a `Z`, whatever the connection's TimeZone. */
export const isoUtc = (expr: string) =>
  `to_char(${expr}, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

/** A `timestamptz` column as ISO-8601 UTC. */
export const isoTz = (expr: string) =>
  `to_char(${expr} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;

/** What a token may hold to be inlined as a SQL literal. */
const SAFE_TOKEN = /^[a-z0-9./ -]+$/;

/** SQL twin of `scriptAgent`: true when the agent in `column` (a trusted
 * column expression) matches any `SCRIPT_AGENTS` rule, null on a null agent. */
export const scriptAgentSql = (column: string) =>
  `(${SCRIPT_AGENTS.map(({ token, exact }) => {
    if (!SAFE_TOKEN.test(token))
      throw new Error(`Unsafe user-agent token: ${token}`);
    return exact
      ? `lower(${column}) = '${token}'`
      : `strpos(lower(${column}), '${token}') > 0`;
  }).join(" OR ")})`;

/** `BURST_WINDOW_MINUTES` as a SQL interval. */
export const BURST_WINDOW_SQL = `interval '${Math.trunc(BURST_WINDOW_MINUTES)} minutes'`;
const WINDOW = BURST_WINDOW_SQL;

/** Clients shown per user in the list: the most recently seen agents. */
const AGENTS_PER_USER = 8;

/**
 * `"user" u` and its LATERAL aggregates:
 * - `ses`: stored sessions, first and last use, distinct IPs, script agents;
 * - `agents`: the distinct agents, most recently seen first;
 * - `acc`: the sign-in methods (`account.provider_id`);
 * - `ip`: other accounts with a session on any of those IPs;
 * - `act`: what the account has used in the app tables;
 * - `burst`: the most sign-ups in a `BURST_WINDOW_MINUTES` window holding
 *   this one, and where the busiest such window starts. Exact: any window
 *   holding this sign-up can slide to start at its own first sign-up, which
 *   lies in the `BURST_WINDOW_MINUTES` before this one.
 */
export const USERS_FROM = `"user" u
LEFT JOIN LATERAL (
  SELECT
    count(*)::int AS sessions,
    min(s.created_at) AS first_sign_in,
    max(greatest(s.created_at, s.updated_at)) AS last_seen,
    count(DISTINCT nullif(s.ip_address, ''))::int AS ip_count,
    coalesce(array_agg(DISTINCT s.ip_address) FILTER (WHERE s.ip_address <> ''), '{}') AS ips,
    coalesce(bool_or(${scriptAgentSql("s.user_agent")}), false) AS script_client
  FROM session s
  WHERE s.user_id = u.id
) ses ON true
LEFT JOIN LATERAL (
  SELECT coalesce(array_agg(g.user_agent ORDER BY g.seen DESC), '{}') AS user_agents
  FROM (
    SELECT s.user_agent, max(greatest(s.created_at, s.updated_at)) AS seen
    FROM session s
    WHERE s.user_id = u.id AND s.user_agent <> ''
    GROUP BY s.user_agent
    ORDER BY seen DESC
    LIMIT ${AGENTS_PER_USER}
  ) g
) agents ON true
LEFT JOIN LATERAL (
  SELECT coalesce(array_agg(DISTINCT a.provider_id), '{}') AS providers
  FROM account a
  WHERE a.user_id = u.id
) acc ON true
LEFT JOIN LATERAL (
  SELECT count(DISTINCT o.user_id)::int AS shared_ip_accounts
  FROM session o
  WHERE o.ip_address = ANY(ses.ips) AND o.user_id <> u.id
) ip ON true
LEFT JOIN LATERAL (
  SELECT
    EXISTS (
      SELECT 1 FROM user_profile p
      WHERE p.id = u.id
        AND (p.body_weight_kg IS NOT NULL OR p.body_height_cm IS NOT NULL
          OR p.sex IS NOT NULL OR p.age IS NOT NULL
          OR p.body_fat_pct IS NOT NULL OR p.activity_level IS NOT NULL)
    ) AS profile,
    (SELECT count(*)::int FROM calculation_log c WHERE c.user_id = u.id) AS calculations,
    (SELECT count(*)::int FROM quiz_attempt q WHERE q.user_id = u.id) AS quizzes,
    EXISTS (SELECT 1 FROM roadmap r WHERE r.user_id = u.id) AS roadmap,
    (SELECT count(*)::int FROM favorite f WHERE f.user_id = u.id) AS favorites,
    (SELECT count(*)::int FROM sync_row y WHERE y.user_id = u.id AND NOT y.deleted) AS synced_rows
) act ON true
LEFT JOIN LATERAL (
  SELECT
    coalesce(max(w.n), 0)::int AS burst_size,
    (array_agg(w.start ORDER BY w.n DESC, w.start))[1] AS burst_start
  FROM (
    SELECT
      b.created_at AS start,
      (SELECT count(*)::int FROM "user" x
        WHERE x.created_at >= b.created_at
          AND x.created_at <= b.created_at + ${WINDOW}) AS n
    FROM "user" b
    WHERE b.created_at >= u.created_at - ${WINDOW}
      AND b.created_at <= u.created_at
  ) w
) burst ON true`;

/** The row `USERS_FROM` selects, before `toAdminUserRow` reads it. */
export const USER_COLUMNS = `u.id, u.name, u.email, u.image, u.role, u.plan,
  u.email_verified AS "emailVerified",
  ${isoUtc("u.created_at")} AS "createdAt",
  ${isoUtc("ses.first_sign_in")} AS "firstSignInAt",
  ${isoUtc("ses.last_seen")} AS "lastSeenAt",
  ses.sessions, ses.ip_count AS "ipCount", ses.script_client AS "scriptClient",
  agents.user_agents AS "userAgents",
  acc.providers,
  ip.shared_ip_accounts AS "sharedIpAccounts",
  act.profile, act.calculations, act.quizzes, act.roadmap, act.favorites,
  act.synced_rows AS "syncedRows",
  burst.burst_size AS "burstSize"`;

const EMAIL_ONLY_UNVERIFIED = `(NOT u.email_verified AND acc.providers = ARRAY['${METHOD_PROVIDER.email}']::text[])`;

/** Each signal as a SQL condition over `USERS_FROM`: the twin of
 * `userSignals`, held to it by the PGlite suite. */
export const SIGNAL_SQL: Record<SignalId, string> = {
  no_sign_in: `(ses.sessions = 0 AND NOT ${EMAIL_ONLY_UNVERIFIED})`,
  email_unverified: EMAIL_ONLY_UNVERIFIED,
  shared_ip: "(ip.shared_ip_accounts > 0)",
  script_client: "ses.script_client",
  burst: `(burst.burst_size >= ${Math.trunc(BURST_MIN_SIGNUPS)})`,
};

const SIGNAL_COUNT = `(${SIGNAL_IDS.map((id) => `${SIGNAL_SQL[id]}::int`).join(" + ")})`;

const HAS_ACTIVITY =
  "(act.profile OR act.roadmap OR act.calculations + act.quizzes + act.favorites + act.synced_rows > 0)";

const ACTIVITY_TOTAL =
  "(act.calculations + act.quizzes + act.favorites + act.synced_rows + act.profile::int + act.roadmap::int)";

/** A boolean filter as a condition: true, false, or not applied. */
const whether = (value: unknown, condition: string) =>
  value === true ? condition : value === false ? `NOT ${condition}` : null;

/** The values of a multi-select that are on its whitelist. */
const picked = <T extends string>(list: readonly T[], value: unknown): T[] =>
  Array.isArray(value) ? value.filter((v): v is T => isOneOf(list, v)) : [];

/**
 * Filter id → SQL, the whitelist listkit builds `WHERE` from. The ids are the
 * config's filter ids (`usersListConfig`); an unknown id or value is dropped.
 */
export const USER_FIELDS: SqlFieldMap = {
  plan: "u.plan",
  role: "u.role",
  verified: "u.email_verified",
  joined: "u.created_at",
  seen: "ses.last_seen",
  method: {
    match: (value, p) => {
      const providers = picked(SIGN_IN_METHODS, value).map(
        (m) => METHOD_PROVIDER[m],
      );
      return providers.length
        ? `acc.providers && ${p(providers)}::text[]`
        : null;
    },
  },
  activity: { match: (value: unknown) => whether(value, HAS_ACTIVITY) },
  signals: {
    match: (value: unknown) => whether(value, `${SIGNAL_COUNT} > 0`),
  },
  signal: {
    match: (value: unknown) => {
      const ids = picked(SIGNAL_IDS, value);
      return ids.length
        ? `(${ids.map((id) => SIGNAL_SQL[id]).join(" OR ")})`
        : null;
    },
  },
};

/** Sort field → SQL. listkit appends the direction and `NULLS LAST`. */
export const USER_SORT: Record<string, string> = {
  name: "lower(u.name)",
  email: "lower(u.email)",
  createdAt: "u.created_at",
  lastSeenAt: "ses.last_seen",
  sessions: "ses.sessions",
  activity: ACTIVITY_TOTAL,
  signals: SIGNAL_COUNT,
};

/** What the search box matches: email, name, or any of the user's IPs. */
export const USER_SEARCH = [
  "u.email",
  "u.name",
  "array_to_string(ses.ips, ' ')",
];

/** One row as `USER_COLUMNS` returns it. */
export type RawUserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  plan: string;
  emailVerified: boolean;
  createdAt: string;
  firstSignInAt: string | null;
  lastSeenAt: string | null;
  sessions: number;
  ipCount: number;
  scriptClient: boolean;
  userAgents: string[];
  providers: string[];
  sharedIpAccounts: number;
  profile: boolean;
  calculations: number;
  quizzes: number;
  roadmap: boolean;
  favorites: number;
  syncedRows: number;
  burstSize: number;
};

/** A SQL row as the list's row: methods, clients and signals read off the
 * facts, the way the page prints them. */
export const toAdminUserRow = (raw: RawUserRow): AdminUserRow => ({
  id: raw.id,
  name: raw.name,
  email: raw.email,
  image: raw.image,
  role: raw.role,
  plan: raw.plan,
  emailVerified: raw.emailVerified,
  createdAt: raw.createdAt,
  methods: methodsOf(raw.providers),
  firstSignInAt: raw.firstSignInAt,
  minutesToSignIn: raw.firstSignInAt
    ? minutesBetween(raw.createdAt, raw.firstSignInAt)
    : null,
  lastSeenAt: raw.lastSeenAt,
  sessions: raw.sessions,
  ips: raw.ipCount,
  sharedIpAccounts: raw.sharedIpAccounts,
  clients: summarizeClients(raw.userAgents),
  activity: {
    profile: raw.profile,
    calculations: raw.calculations,
    quizzes: raw.quizzes,
    roadmap: raw.roadmap,
    favorites: raw.favorites,
    syncedRows: raw.syncedRows,
  },
  signals: userSignals({
    emailVerified: raw.emailVerified,
    providers: raw.providers,
    sessions: raw.sessions,
    sharedIpAccounts: raw.sharedIpAccounts,
    scriptClient: raw.scriptClient,
    burstSize: raw.burstSize,
  }),
});
