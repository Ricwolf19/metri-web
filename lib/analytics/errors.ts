import { type AnalyticsWindow, clampWindow, shiftDay } from "./range";

/**
 * Pure side of the Sentry dashboard: the period Sentry is asked for, the
 * shapes it answers in, and how the two projects' answers combine. `sentry.ts`
 * fetches.
 */

/** Sentry's stats and issue search go back 90 days on the plans we use. */
export const SENTRY_MAX_DAYS = 90;

/** The two Sentry projects the dashboard reads: the website and the mobile
 * app. Their slugs are server config (`sentry.ts`); these keys and labels are
 * what the cards print. */
export const SENTRY_PROJECTS = ["web", "app"] as const;

export type SentryProject = (typeof SENTRY_PROJECTS)[number];

export const PROJECT_LABEL: Record<SentryProject, string> = {
  web: "Web",
  app: "App",
};

/** One answer per project: `null` where that project didn't answer. */
export type ByProject<T> = Record<SentryProject, T | null>;

/** Both projects' answers as one, or null when neither answered (the card's
 * "didn't answer" state): a project that is missing never hides the other. */
export const bothOrNull = <T>(by: ByProject<T>): ByProject<T> | null =>
  SENTRY_PROJECTS.every((p) => by[p] === null) ? null : by;

/** The projects that didn't answer. */
export const missingProjects = (by: ByProject<unknown>): SentryProject[] =>
  SENTRY_PROJECTS.filter((p) => by[p] === null);

/** A number summed over the projects that answered; null when none did. */
export const sumProjects = <T>(
  by: ByProject<T>,
  value: (t: T) => number,
): number | null =>
  SENTRY_PROJECTS.reduce<number | null>((n, p) => {
    const t = by[p];
    return t === null ? n : (n ?? 0) + value(t);
  }, null);

/** "Web 4 · App 2"; a project that didn't answer reads "App —". */
export const perProject = <T>(
  by: ByProject<T>,
  value: (t: T) => number,
  format: (n: number) => string,
): string =>
  SENTRY_PROJECTS.map((p) => {
    const t = by[p];
    return `${PROJECT_LABEL[p]} ${t === null ? "—" : format(value(t))}`;
  }).join(" · ");

/** Two daily series over the same window, added day by day. */
export const sumSeries = (
  a: readonly { date: string; value: number }[],
  b: readonly { date: string; value: number }[],
): { date: string; value: number }[] => {
  const other = new Map(b.map((p) => [p.date, p.value]));
  return a.map((p) => ({
    date: p.date,
    value: p.value + (other.get(p.date) ?? 0),
  }));
};

/** Relative (`statsPeriod=30d`) when the window runs to today, so Sentry's
 * own "now" is the end; explicit start/end otherwise. */
export const sentryPeriod = (
  requested: AnalyticsWindow,
  today: string,
): { query: string; window: AnalyticsWindow; clamped: boolean } => {
  const { window, clamped } = clampWindow(requested, SENTRY_MAX_DAYS);
  const query =
    window.endDate >= today
      ? `statsPeriod=${window.days}d`
      : `start=${window.startDate}T00:00:00&end=${shiftDay(window.endDate, 1)}T00:00:00`;
  return { query, window, clamped };
};

type StatsV2 = {
  intervals?: unknown;
  groups?: {
    totals?: Record<string, unknown>;
    series?: Record<string, unknown>;
  }[];
};

const FIELD = "sum(quantity)";

export const statsTotal = (json: unknown): number =>
  ((json as StatsV2 | null)?.groups ?? []).reduce(
    (n, g) => n + Number(g.totals?.[FIELD] ?? 0),
    0,
  );

/** Events per interval start day (`YYYY-MM-DD`), summed across groups. */
export const statsSeries = (json: unknown): Map<string, number> => {
  const data = json as StatsV2 | null;
  const intervals = Array.isArray(data?.intervals) ? data.intervals : [];
  const out = new Map<string, number>();
  for (const g of data?.groups ?? []) {
    const series = g.series?.[FIELD];
    if (!Array.isArray(series)) continue;
    intervals.forEach((at, i) => {
      const day = String(at).slice(0, 10);
      out.set(day, (out.get(day) ?? 0) + Number(series[i] ?? 0));
    });
  }
  return out;
};

export type SentryIssue = {
  id: string;
  /** Which project it came from: we asked that project, so we know. */
  project: SentryProject;
  shortId: string;
  title: string;
  culprit: string;
  level: string;
  count: number;
  users: number;
  firstSeen: string;
  lastSeen: string;
  /** Only an https link to Sentry survives parsing. */
  permalink: string | null;
};

export const parseIssues = (
  json: unknown,
  project: SentryProject,
): SentryIssue[] | null => {
  if (!Array.isArray(json)) return null;
  return json.map((i: Record<string, unknown>) => {
    const permalink = typeof i.permalink === "string" ? i.permalink : "";
    return {
      id: String(i.id ?? ""),
      project,
      shortId: String(i.shortId ?? ""),
      title: String(i.title ?? "(untitled)"),
      culprit: String(i.culprit ?? ""),
      level: String(i.level ?? "error"),
      count: Number(i.count ?? 0),
      users: Number(i.userCount ?? 0),
      firstSeen: String(i.firstSeen ?? ""),
      lastSeen: String(i.lastSeen ?? ""),
      permalink: permalink.startsWith("https://") ? permalink : null,
    };
  });
};

/** Both projects' issues as one list, most events first (the latest seen
 * first on a tie), `limit` at most, and the projects that didn't answer. */
export const mergeIssues = (
  by: ByProject<SentryIssue[]>,
  limit: number,
): { issues: SentryIssue[]; missing: SentryProject[] } => ({
  issues: SENTRY_PROJECTS.flatMap((p) => by[p] ?? [])
    .sort((a, b) => b.count - a.count || b.lastSeen.localeCompare(a.lastSeen))
    .slice(0, limit),
  missing: missingProjects(by),
});

const SHA = /^[0-9a-f]{12,40}$/i;

/**
 * A release as a person names it. The site releases as a commit SHA, which
 * prints short; the app releases as `package@version+build` (what the React
 * Native SDK sets: `com.ricwolf19.metri@1.28.0+34`), which prints as the
 * version and its build, `1.28.0 (34)`.
 */
export const releaseLabel = (raw: string): string => {
  if (!raw) return "(not set)";
  if (SHA.test(raw)) return raw.slice(0, 7);
  const at = raw.lastIndexOf("@");
  const name = at > 0 ? raw.slice(at + 1) : raw;
  const plus = name.indexOf("+");
  const version = plus > 0 ? name.slice(0, plus) : name;
  const build = plus > 0 ? name.slice(plus + 1) : "";
  const short = SHA.test(version) ? version.slice(0, 7) : version;
  return build ? `${short} (${build})` : short || raw;
};

/** Discover rows (`?field=x&field=count()`) as label/value pairs; a release
 * prints through `releaseLabel`. */
export const parseDiscover = (
  json: unknown,
  field: string,
): { label: string; value: number }[] | null => {
  const data = (json as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) return null;
  return data.map((row: Record<string, unknown>) => {
    const raw = String(row[field] ?? "");
    return {
      label: field === "release" ? releaseLabel(raw) : raw || "(not set)",
      value: Number(row["count()"] ?? 0),
    };
  });
};
