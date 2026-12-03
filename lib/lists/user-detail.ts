import "server-only";

import { listPool } from "@/lib/lists/pool";
import { classifyUserAgent, type ClientInfo } from "@/lib/lists/user-agent";
import {
  type AdminUserRow,
  BURST_MIN_SIGNUPS,
  methodsOf,
  type SignInMethod,
} from "@/lib/lists/user-facts";
import {
  BURST_WINDOW_SQL,
  isoTz,
  isoUtc,
  type RawUserRow,
  toAdminUserRow,
  USER_COLUMNS,
  USERS_FROM,
} from "@/lib/lists/users-sql";
import { event } from "@/lib/log/logger";

/**
 * One account in full for `/admin/users/[id]`: the list's row (same `FROM`,
 * same facts, same signals) plus its sessions, linked sign-in methods,
 * pending email links, the accounts it shares IPs with and the sign-ups in
 * its burst, in one statement. Server-only and never a server action; the
 * page gates it with `requireAdmin`. Never selected: session tokens,
 * verification identifiers (they hold the link's token), password hashes
 * and OAuth tokens.
 */

/** Rows a list on the page shows at most. */
export const DETAIL_LIMIT = { sessions: 100, peers: 50 } as const;

export type UserSession = {
  id: string;
  ip: string | null;
  userAgent: string | null;
  client: ClientInfo;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  /** Past its expiry on the database's clock, at read time. */
  expired: boolean;
};

export type LinkedAccount = {
  /** `account.provider_id`. */
  provider: string;
  method: SignInMethod | null;
  createdAt: string;
  updatedAt: string;
  /** A credential row with a password hash stored. */
  hasPassword: boolean;
};

/** A stored email link (Better Auth keeps reset and delete-account links in
 * `verification`; verification links are signed and never stored). */
export type PendingLink = {
  kind: "reset" | "delete";
  createdAt: string;
  expiresAt: string;
  expired: boolean;
};

export type PeerAccount = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  /** The IPs it shares with this account (shared-IP peers only). */
  ips: string[];
};

export type AdminUserDetail = {
  user: AdminUserRow;
  sessions: UserSession[];
  accounts: LinkedAccount[];
  pendingLinks: PendingLink[];
  sharedWith: PeerAccount[];
  /** The other sign-ups in the busiest burst window holding this one;
   * empty when it joined in no burst. */
  burstPeers: PeerAccount[];
  profileUpdatedAt: string | null;
  lastCalculationAt: string | null;
  lastQuizAt: string | null;
  roadmapUpdatedAt: string | null;
  syncedTables: { table: string; rows: number }[];
};

export type UserDetailResult =
  | { status: "ok"; detail: AdminUserDetail }
  | { status: "missing" }
  | { status: "failed" };

/** The database's clock as a UTC `timestamp`, to compare stored ones with. */
const NOW_UTC = "(now() AT TIME ZONE 'UTC')";

const peerJson = (alias: string, ips: string) =>
  `json_build_object('id', ${alias}.id, 'email', ${alias}.email, 'name', ${alias}.name, 'createdAt', ${isoUtc(`${alias}.created_at`)}, 'ips', ${ips})`;

const DETAIL_SQL = `SELECT ${USER_COLUMNS},
  (SELECT coalesce(json_agg(json_build_object(
      'id', s.id,
      'ip', nullif(s.ip_address, ''),
      'userAgent', nullif(s.user_agent, ''),
      'createdAt', ${isoUtc("s.created_at")},
      'lastSeenAt', ${isoUtc("greatest(s.created_at, s.updated_at)")},
      'expiresAt', ${isoUtc("s.expires_at")},
      'expired', s.expires_at < ${NOW_UTC}
    ) ORDER BY s.created_at DESC), '[]'::json)
    FROM (
      SELECT id, ip_address, user_agent, created_at, updated_at, expires_at
      FROM session WHERE user_id = u.id
      ORDER BY created_at DESC LIMIT ${DETAIL_LIMIT.sessions}
    ) s
  ) AS "sessionList",
  (SELECT coalesce(json_agg(json_build_object(
      'provider', a.provider_id,
      'createdAt', ${isoUtc("a.created_at")},
      'updatedAt', ${isoUtc("a.updated_at")},
      'hasPassword', a.password IS NOT NULL
    ) ORDER BY a.created_at), '[]'::json)
    FROM account a WHERE a.user_id = u.id
  ) AS "accountList",
  (SELECT coalesce(json_agg(json_build_object(
      'kind', CASE WHEN v.identifier LIKE 'reset-password:%' THEN 'reset' ELSE 'delete' END,
      'createdAt', ${isoUtc("v.created_at")},
      'expiresAt', ${isoUtc("v.expires_at")},
      'expired', v.expires_at < ${NOW_UTC}
    ) ORDER BY v.created_at DESC), '[]'::json)
    FROM verification v
    WHERE v.value = u.id
      AND (v.identifier LIKE 'reset-password:%' OR v.identifier LIKE 'delete-account-%')
  ) AS "pendingLinks",
  (SELECT coalesce(json_agg(${peerJson("o", "o.ips")} ORDER BY o.email), '[]'::json)
    FROM (
      SELECT ou.id, ou.email, ou.name, ou.created_at,
        array_agg(DISTINCT os.ip_address ORDER BY os.ip_address) AS ips
      FROM session os JOIN "user" ou ON ou.id = os.user_id
      WHERE os.ip_address = ANY(ses.ips) AND os.user_id <> u.id
      GROUP BY ou.id
      ORDER BY ou.email LIMIT ${DETAIL_LIMIT.peers}
    ) o
  ) AS "sharedWith",
  (SELECT coalesce(json_agg(${peerJson("p", "'[]'::json")} ORDER BY p.created_at), '[]'::json)
    FROM (
      SELECT b.id, b.email, b.name, b.created_at FROM "user" b
      WHERE burst.burst_size >= ${Math.trunc(BURST_MIN_SIGNUPS)} AND b.id <> u.id
        AND b.created_at >= burst.burst_start
        AND b.created_at <= burst.burst_start + ${BURST_WINDOW_SQL}
      ORDER BY b.created_at LIMIT ${DETAIL_LIMIT.peers}
    ) p
  ) AS "burstPeers",
  ${isoUtc("(SELECT pr.updated_at FROM user_profile pr WHERE pr.id = u.id)")} AS "profileUpdatedAt",
  ${isoUtc("(SELECT max(c.created_at) FROM calculation_log c WHERE c.user_id = u.id)")} AS "lastCalculationAt",
  ${isoTz("(SELECT max(q.created_at) FROM quiz_attempt q WHERE q.user_id = u.id)")} AS "lastQuizAt",
  ${isoTz("(SELECT r.updated_at FROM roadmap r WHERE r.user_id = u.id)")} AS "roadmapUpdatedAt",
  (SELECT coalesce(json_agg(json_build_object('table', t.table_name, 'rows', t.n) ORDER BY t.n DESC, t.table_name), '[]'::json)
    FROM (
      SELECT y.table_name, count(*)::int AS n FROM sync_row y
      WHERE y.user_id = u.id AND NOT y.deleted
      GROUP BY y.table_name
    ) t
  ) AS "syncedTables"
FROM ${USERS_FROM}
WHERE u.id = $1`;

type RawDetailRow = RawUserRow & {
  sessionList: Omit<UserSession, "client">[];
  accountList: Omit<LinkedAccount, "method">[];
  pendingLinks: PendingLink[];
  sharedWith: PeerAccount[];
  burstPeers: PeerAccount[];
  profileUpdatedAt: string | null;
  lastCalculationAt: string | null;
  lastQuizAt: string | null;
  roadmapUpdatedAt: string | null;
  syncedTables: { table: string; rows: number }[];
};

/** Better Auth ids are URL-safe; anything else can't be one. */
const USER_ID = /^[\w-]{1,128}$/;

/** Read one account for its admin page: `missing` for an id that isn't
 * one, `failed` when the database didn't answer (logged). */
export const readAdminUserDetail = async (
  id: string,
): Promise<UserDetailResult> => {
  if (!USER_ID.test(id)) return { status: "missing" };
  try {
    const { rows } = await listPool.query(DETAIL_SQL, [id]);
    const raw = rows[0] as RawDetailRow | undefined;
    if (!raw) return { status: "missing" };
    return {
      status: "ok",
      detail: {
        user: toAdminUserRow(raw),
        sessions: raw.sessionList.map((s) => ({
          ...s,
          client: classifyUserAgent(s.userAgent),
        })),
        accounts: raw.accountList.map((a) => ({
          ...a,
          method: methodsOf([a.provider])[0] ?? null,
        })),
        pendingLinks: raw.pendingLinks,
        sharedWith: raw.sharedWith,
        burstPeers: raw.burstPeers,
        profileUpdatedAt: raw.profileUpdatedAt,
        lastCalculationAt: raw.lastCalculationAt,
        lastQuizAt: raw.lastQuizAt,
        roadmapUpdatedAt: raw.roadmapUpdatedAt,
        syncedTables: raw.syncedTables,
      },
    };
  } catch (error) {
    event.warn("admin.user-detail-failed", { error: String(error) });
    return { status: "failed" };
  }
};
