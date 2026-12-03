/**
 * What the admin users list and a user's page say about an account, from the
 * facts its SQL gathers (`users-sql.ts`): how it signs in, what it has used,
 * and the signals worth a second look. Pure and client-safe. Every signal has
 * a SQL twin (`SIGNAL_SQL`) for the list's filters and sort; the PGlite suite
 * (`users.integration.test.ts`) holds the two to the same answer.
 */

import type { ClientInfo } from "@/lib/lists/user-agent";

// ── Sign-in methods ─────────────────────────────────────────────────────

export const SIGN_IN_METHODS = ["email", "google", "github"] as const;
export type SignInMethod = (typeof SIGN_IN_METHODS)[number];

export const METHOD_LABEL: Record<SignInMethod, string> = {
  email: "Email",
  google: "Google",
  github: "GitHub",
};

/** Better Auth's `account.provider_id` behind each method: a password is a
 * `credential` row. */
export const METHOD_PROVIDER: Record<SignInMethod, string> = {
  email: "credential",
  google: "google",
  github: "github",
};

/** The methods an account's `provider_id`s add up to, in a fixed order. */
export const methodsOf = (providers: readonly string[]): SignInMethod[] =>
  SIGN_IN_METHODS.filter((m) => providers.includes(METHOD_PROVIDER[m]));

/** Signs in with a password and nothing else. */
export const isEmailOnly = (providers: readonly string[]) =>
  providers.length === 1 && providers[0] === METHOD_PROVIDER.email;

// ── Activity ────────────────────────────────────────────────────────────

/** What an account has really used, from the app tables. */
export type UserActivity = {
  /** A `user_profile` row with at least one body field (weight, height,
   * sex, age, body fat, activity level). */
  profile: boolean;
  calculations: number;
  quizzes: number;
  roadmap: boolean;
  favorites: number;
  /** Live `sync_row`s (tombstones left out). */
  syncedRows: number;
};

/** A count and its noun: "1 session", "12 calcs", "2 quizzes". */
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/** The activity as short phrases, only what's there ("Profile", "12 calcs",
 * "Roadmap"…); empty when nothing is. */
export const activityItems = (a: UserActivity): string[] =>
  [
    a.profile ? "Profile" : null,
    a.calculations ? plural(a.calculations, "calc") : null,
    a.quizzes ? plural(a.quizzes, "quiz", "quizzes") : null,
    a.roadmap ? "Roadmap" : null,
    a.favorites ? plural(a.favorites, "favorite") : null,
    a.syncedRows ? `${a.syncedRows.toLocaleString("en-US")} synced` : null,
  ].filter((item): item is string => item !== null);

// ── Signals ─────────────────────────────────────────────────────────────

/** "Joined in a burst": at least this many sign-ups inside one window of
 * this many minutes, this account among them. */
export const BURST_WINDOW_MINUTES = 10;
export const BURST_MIN_SIGNUPS = 3;

export const SIGNAL_IDS = [
  "no_sign_in",
  "email_unverified",
  "shared_ip",
  "script_client",
  "burst",
] as const;
export type SignalId = (typeof SIGNAL_IDS)[number];

/** Each signal's name where no number goes with it (the filter's options). */
export const SIGNAL_NAMES: Record<SignalId, string> = {
  no_sign_in: "No sign-in yet",
  email_unverified: "Email only, unverified",
  shared_ip: "Shares an IP",
  script_client: "Script client",
  burst: "Joined in a burst",
};

/** The facts the signals are read from (one list row's worth). */
export type UserFacts = {
  emailVerified: boolean;
  /** `account.provider_id`s. */
  providers: readonly string[];
  /** Sessions still stored. */
  sessions: number;
  /** Other accounts seen on any of this one's IP addresses. */
  sharedIpAccounts: number;
  /** Any session's agent is a script (`SCRIPT_AGENTS`). */
  scriptClient: boolean;
  /** The most sign-ups in a burst window holding this one (1 = alone). */
  burstSize: number;
};

/** A hint, never a verdict: a short label and the sentence that says what
 * it means and what else looks the same. */
export type UserSignal = { id: SignalId; label: string; hint: string };

const accounts = (n: number) => plural(n, "account");

/**
 * The signals an account raises, in `SIGNAL_IDS` order. "No sign-in yet"
 * stays quiet on an unverified email-only account: it can't sign in until
 * the address is confirmed, which its own signal already says.
 */
export const userSignals = (f: UserFacts): UserSignal[] => {
  const unverifiedEmailOnly = !f.emailVerified && isEmailOnly(f.providers);
  const signals: UserSignal[] = [];
  if (f.sessions === 0 && !unverifiedEmailOnly)
    signals.push({
      id: "no_sign_in",
      label: SIGNAL_NAMES.no_sign_in,
      hint: "No session on record. Someone who signed out on every device looks the same: signing out deletes the session.",
    });
  if (unverifiedEmailOnly)
    signals.push({
      id: "email_unverified",
      label: SIGNAL_NAMES.email_unverified,
      hint: "Signed up with a password and never confirmed the address, so it can't sign in yet. The monthly cleanup purges unverified email-only accounts.",
    });
  if (f.sharedIpAccounts > 0)
    signals.push({
      id: "shared_ip",
      label: `Shares an IP with ${accounts(f.sharedIpAccounts)}`,
      hint: "Another account signed in from one of this account's IP addresses. Households, offices, campuses, mobile carriers and VPNs share addresses too.",
    });
  if (f.scriptClient)
    signals.push({
      id: "script_client",
      label: SIGNAL_NAMES.script_client,
      hint: "A session came from an HTTP library, a headless browser or a crawler, not the app or a browser. Someone trying the API by hand looks the same.",
    });
  if (f.burstSize >= BURST_MIN_SIGNUPS)
    signals.push({
      id: "burst",
      label: SIGNAL_NAMES.burst,
      hint: `One of ${f.burstSize} sign-ups within ${BURST_WINDOW_MINUTES} minutes. A shared link or a group signing up together looks the same.`,
    });
  return signals;
};

// ── Time ────────────────────────────────────────────────────────────────

/** Whole minutes from one ISO instant to a later one (never negative). */
export const minutesBetween = (fromIso: string, toIso: string) =>
  Math.max(0, Math.floor((Date.parse(toIso) - Date.parse(fromIso)) / 60_000));

/** A span of minutes, short: "under a minute", "12 min", "3 h", "5 d". */
export const formatSpan = (minutes: number) => {
  if (minutes < 1) return "under a minute";
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 48 * 60) return `${Math.floor(minutes / 60)} h`;
  return `${Math.floor(minutes / (24 * 60)).toLocaleString("en-US")} d`;
};

/** How long ago an instant was: "just now", "12 min ago", "3 h ago"… */
export const timeAgo = (iso: string, now = Date.now()) => {
  const minutes = minutesBetween(iso, new Date(now).toISOString());
  return minutes < 1 ? "just now" : `${formatSpan(minutes)} ago`;
};

// ── The list's row ──────────────────────────────────────────────────────

/** One row of the admin users list, as `listAdminUsers` returns it. ISO
 * strings are UTC. */
export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  plan: string;
  emailVerified: boolean;
  createdAt: string;
  methods: SignInMethod[];
  /** The earliest stored session; null without one. */
  firstSignInAt: string | null;
  /** Minutes from joining to that session. */
  minutesToSignIn: number | null;
  /** The latest a stored session was used. */
  lastSeenAt: string | null;
  sessions: number;
  /** Distinct IP addresses across its sessions. */
  ips: number;
  sharedIpAccounts: number;
  /** Distinct clients, most recently seen first. */
  clients: ClientInfo[];
  activity: UserActivity;
  signals: UserSignal[];
};

/** How long after joining the account first signed in. */
export const firstSignInText = (user: AdminUserRow) =>
  user.minutesToSignIn === null
    ? "No sign-in yet"
    : user.minutesToSignIn < 1
      ? "Signed in right away"
      : `Signed in after ${formatSpan(user.minutesToSignIn)}`;

/** Sessions and IPs, short: "3 sessions · 2 IPs". */
export const sessionsText = (user: AdminUserRow) =>
  `${plural(user.sessions, "session")} · ${plural(user.ips, "IP")}`;
