import "server-only";

import { createApiClient } from "@/lib/cache/api";
import { tags } from "@/lib/cache/tags";
import { event } from "@/lib/log/logger";

import {
  bothOrNull,
  type ByProject,
  mergeIssues,
  parseDiscover,
  parseIssues,
  type SentryIssue,
  type SentryProject,
  sentryPeriod,
  statsSeries,
  statsTotal,
} from "./errors";
import { type AnalyticsWindow, fillDays } from "./range";
import {
  simSentryBreakdown,
  simSentryDaily,
  simSentryIssues,
  simSentryTotals,
  simulating,
} from "./simulate";

/**
 * Sentry admin reads via the Sentry Web API (https://sentry.io/api/0/), for
 * two projects in one org: the website (`web`) and the mobile app (`app`).
 *
 * Auth: `SENTRY_API_TOKEN` — a **User Auth Token** (or Internal Integration)
 * with `event:read project:read org:read` that can read both projects. This
 * is NOT the same as `SENTRY_AUTH_TOKEN` (the build-time Organization Auth
 * Token used by `withSentryConfig` to upload source maps — those org tokens
 * can't read issues). Org and the web project default to the values wired in
 * `next.config.ts`, the app project to the one in the app's `app.json`, and
 * can be overridden via `SENTRY_ORG` / `SENTRY_PROJECT` /
 * `SENTRY_MOBILE_PROJECT`.
 *
 * Every read returns `null` on missing config or any failure — the token never
 * reaches the client and errors never bubble to the page (same contract as the
 * PostHog / GA panels). A project the token can't see reads as one that didn't
 * answer, so the other project's cards still show.
 */
const token = process.env.SENTRY_API_TOKEN;
const org = process.env.SENTRY_ORG || "metri-ku";
const SLUGS: Record<SentryProject, string> = {
  web: process.env.SENTRY_PROJECT || "javascript-nextjs",
  app: process.env.SENTRY_MOBILE_PROJECT || "metri-mobile",
};
// EU-hosted organizations read from https://de.sentry.io.
const API = `${(process.env.SENTRY_API_HOST || "https://sentry.io").replace(/\/$/, "")}/api/0`;

export const sentryConfigured = (): boolean => Boolean(token);

/** The project's Sentry slug, for a card that names where it reads. */
export const sentryProjectSlug = (project: SentryProject): string =>
  SLUGS[project];

const api = createApiClient({
  baseUrl: API,
  tag: tags.metrics.sentry,
  headers: () => (token ? { Authorization: `Bearer ${token}` } : null),
});

/** No Sentry token on a dev server: every reader answers with made-up data. */
const simulated = () => simulating(sentryConfigured());

const sentryFetch = (path: string): Promise<unknown | null> =>
  api.request<unknown>(path);

/** Org-scoped endpoints filter by numeric project id, not slug. Null when the
 * project doesn't exist or the token can't read it. */
const projectId = async (project: SentryProject): Promise<string | null> => {
  const data = (await sentryFetch(`/projects/${org}/${SLUGS[project]}/`)) as {
    id?: string;
  } | null;
  return data?.id ? String(data.id) : null;
};

/** A project's reader that never rejects: an answer it can't parse reads as
 * one that didn't answer (logged), so one project never takes the other's
 * cards, or the page, down with it. */
const settled =
  <A extends unknown[], T>(read: (...args: A) => Promise<T | null>) =>
  async (...args: A): Promise<T | null> => {
    try {
      return await read(...args);
    } catch (error) {
      event.warn("admin.sentry-read-failed", { error: String(error) });
      return null;
    }
  };

/** One read per project, at once; null when neither answered. */
const both = async <T>(
  read: (project: SentryProject) => Promise<T | null>,
): Promise<ByProject<T> | null> => {
  const [web, app] = await Promise.all([read("web"), read("app")]);
  return bothOrNull<T>({ web, app });
};

const STATS = `field=sum(quantity)&category=error&outcome=accepted&groupBy=outcome`;

export type SentryErrorTotals = { last24h: number; last14d: number };

/** Accepted error events for the last 24 hours and 14 days, whatever the
 * dashboard's window: the two numbers worth glancing at every day. */
export const getSentryErrorTotals = settled(
  async (project: SentryProject): Promise<SentryErrorTotals | null> => {
    if (simulated()) return simSentryTotals(project);
    if (!token) return null;
    const id = await projectId(project);
    if (!id) return null;
    const base = `/organizations/${org}/stats_v2/?${STATS}&project=${id}`;
    const [day, twoWeeks] = await Promise.all([
      sentryFetch(`${base}&statsPeriod=24h&interval=1h`),
      sentryFetch(`${base}&statsPeriod=14d&interval=1d`),
    ]);
    if (day === null || twoWeeks === null) return null;
    return { last24h: statsTotal(day), last14d: statsTotal(twoWeeks) };
  },
);

/** Both projects' totals (the overview's pulse). */
export const getSentryErrorTotalsAll = () => both(getSentryErrorTotals);

type DailyPoint = { date: string; value: number };

/** Errors per day across the window (at most the last 90 days). */
export const getSentryDaily = settled(
  async (
    project: SentryProject,
    window: AnalyticsWindow,
    today: string,
  ): Promise<DailyPoint[] | null> => {
    if (simulated())
      return simSentryDaily(project, sentryPeriod(window, today).window);
    if (!token) return null;
    const id = await projectId(project);
    if (!id) return null;
    const period = sentryPeriod(window, today);
    const json = await sentryFetch(
      `/organizations/${org}/stats_v2/?${STATS}&project=${id}&interval=1d&${period.query}`,
    );
    if (json === null) return null;
    return fillDays(period.window, statsSeries(json));
  },
);

/** Both projects' errors per day, over the same days. */
export const getSentryDailyAll = (window: AnalyticsWindow, today: string) =>
  both((p) => getSentryDaily(p, window, today));

/** Unresolved issues seen in the window, most events first. */
export const getTopSentryIssues = settled(
  async (
    project: SentryProject,
    window: AnalyticsWindow,
    today: string,
    // Typed: `settled`'s generic would otherwise read the default as unknown.
    limit: number = 10,
  ): Promise<SentryIssue[] | null> => {
    if (simulated()) return simSentryIssues(project, window, limit);
    if (!token) return null;
    const id = await projectId(project);
    if (!id) return null;
    const { query } = sentryPeriod(window, today);
    return parseIssues(
      await sentryFetch(
        `/organizations/${org}/issues/?project=${id}&query=is:unresolved&sort=freq&limit=${limit}&collapse=stats&${query}`,
      ),
      project,
    );
  },
);

/** Both projects' unresolved issues as one list, most events first, `limit`
 * at most, with the projects that didn't answer; null when neither did. */
export const getTopSentryIssuesAll = async (
  window: AnalyticsWindow,
  today: string,
  limit = 10,
): Promise<{ issues: SentryIssue[]; missing: SentryProject[] } | null> => {
  const by = await both((p) => getTopSentryIssues(p, window, today, limit));
  return by === null ? null : mergeIssues(by, limit);
};

/** Breakdown id → the Discover field it groups by. Tags resolve by name:
 * `os` is the system with its version ("Android 14"), `device` the model
 * ("SM-A546E"), and `level` is `fatal` for a crash. */
const DISCOVER_FIELDS = {
  release: "release",
  browser: "browser.name",
  page: "transaction",
  os: "os.name",
  osVersion: "os",
  device: "device",
  level: "level",
} as const;

export type SentryBreakdownId = keyof typeof DISCOVER_FIELDS;

/** Error events grouped by one field (release, route, browser, system,
 * device, level). */
export const getSentryBreakdown = settled(
  async (
    project: SentryProject,
    id: SentryBreakdownId,
    window: AnalyticsWindow,
    today: string,
  ): Promise<{ label: string; value: number }[] | null> => {
    if (simulated()) return simSentryBreakdown(project, id, window);
    if (!token) return null;
    const pid = await projectId(project);
    if (!pid) return null;
    const field = DISCOVER_FIELDS[id];
    const { query } = sentryPeriod(window, today);
    const q = encodeURIComponent(`event.type:error has:${field}`);
    return parseDiscover(
      await sentryFetch(
        `/organizations/${org}/events/?field=${encodeURIComponent(field)}&field=count()&query=${q}&sort=-count()&per_page=8&project=${pid}&${query}`,
      ),
      field,
    );
  },
);
