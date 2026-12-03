import { describe, expect, it } from "vitest";

import {
  bothOrNull,
  mergeIssues,
  missingProjects,
  parseDiscover,
  parseIssues,
  perProject,
  releaseLabel,
  type SentryIssue,
  sentryPeriod,
  statsSeries,
  statsTotal,
  sumProjects,
  sumSeries,
} from "./errors";
import { lastDays, parseRange } from "./range";

const TODAY = "2026-11-12";

describe("sentryPeriod", () => {
  it("asks relative to Sentry's now when the window runs to today", () => {
    expect(sentryPeriod(lastDays(30, TODAY), TODAY).query).toBe(
      "statsPeriod=30d",
    );
  });

  it("asks for explicit bounds for a past window, end exclusive", () => {
    const w = parseRange({ from: "2026-10-01", to: "2026-10-31" }, TODAY);
    expect(sentryPeriod(w, TODAY).query).toBe(
      "start=2026-10-01T00:00:00&end=2026-11-01T00:00:00",
    );
  });

  it("reads 90 days at most", () => {
    const p = sentryPeriod(lastDays(365, TODAY), TODAY);
    expect(p).toMatchObject({ clamped: true, query: "statsPeriod=90d" });
  });
});

describe("parsing", () => {
  const stats = {
    intervals: ["2026-11-10T00:00:00Z", "2026-11-11T00:00:00Z"],
    groups: [
      { totals: { "sum(quantity)": 5 }, series: { "sum(quantity)": [2, 3] } },
      { totals: { "sum(quantity)": 1 }, series: { "sum(quantity)": [1, 0] } },
    ],
  };

  it("sums stats_v2 totals and series across groups", () => {
    expect(statsTotal(stats)).toBe(6);
    expect([...statsSeries(stats)]).toEqual([
      ["2026-11-10", 3],
      ["2026-11-11", 3],
    ]);
  });

  it("keeps only https permalinks", () => {
    const [ok, bad] = parseIssues(
      [
        {
          id: "1",
          permalink: "https://metri-ku.sentry.io/issues/1/",
          count: "4",
          userCount: 2,
        },
        { id: "2", permalink: "javascript:alert(1)" },
      ],
      "web",
    )!;
    expect(ok).toMatchObject({
      count: 4,
      users: 2,
      permalink: "https://metri-ku.sentry.io/issues/1/",
    });
    expect(bad.permalink).toBeNull();
    expect(parseIssues({ detail: "nope" }, "web")).toBeNull();
  });

  it("labels every issue with the project it was asked of", () => {
    // A React Native issue as the org issues endpoint returns it.
    const [crash] = parseIssues(
      [
        {
          id: "6021",
          shortId: "METRI-MOBILE-3",
          title:
            "Invariant Violation: Text strings must be rendered within a <Text> component.",
          culprit: "src/features/nutrition/MealRow",
          level: "fatal",
          count: "7",
          userCount: 3,
          permalink: "https://metri-ku.sentry.io/issues/6021/",
          project: { id: "4511843228844032", slug: "metri-mobile" },
        },
      ],
      "app",
    )!;
    expect(crash).toMatchObject({
      project: "app",
      shortId: "METRI-MOBILE-3",
      level: "fatal",
      count: 7,
      users: 3,
    });
  });

  it("shortens a commit-SHA release", () => {
    expect(
      parseDiscover(
        {
          data: [
            {
              release: "0f49d04aa11bb22cc33dd44ee55ff66778899aab",
              "count()": 3,
            },
          ],
        },
        "release",
      ),
    ).toEqual([{ label: "0f49d04", value: 3 }]);
  });
});

describe("release labels", () => {
  it("prints an app release as its version and build", () => {
    expect(releaseLabel("com.ricwolf19.metri@1.28.0+34")).toBe("1.28.0 (34)");
    expect(releaseLabel("com.ricwolf19.metri@1.28.0")).toBe("1.28.0");
  });

  it("shortens a commit SHA, alone or after a package", () => {
    expect(releaseLabel("0f49d04aa11bb22cc33dd44ee55ff66778899aab")).toBe(
      "0f49d04",
    );
    expect(releaseLabel("metri@0f49d04aa11bb22cc33dd44ee55ff66778899aab")).toBe(
      "0f49d04",
    );
  });

  it("keeps any other name, and names a missing one", () => {
    expect(releaseLabel("v2")).toBe("v2");
    expect(releaseLabel("")).toBe("(not set)");
  });

  it("applies to release rows only", () => {
    expect(
      parseDiscover(
        {
          data: [
            { release: "com.ricwolf19.metri@1.28.0+34", "count()": 9 },
            { release: "", "count()": 1 },
          ],
        },
        "release",
      ),
    ).toEqual([
      { label: "1.28.0 (34)", value: 9 },
      { label: "(not set)", value: 1 },
    ]);
    expect(
      parseDiscover(
        { data: [{ os: "Android 14", "count()": 5 }, { "count()": 2 }] },
        "os",
      ),
    ).toEqual([
      { label: "Android 14", value: 5 },
      { label: "(not set)", value: 2 },
    ]);
  });
});

describe("two projects", () => {
  const issue = (
    project: SentryIssue["project"],
    id: string,
    count: number,
    lastSeen = "2026-11-12T10:00:00Z",
  ): SentryIssue => ({
    id,
    project,
    shortId: id,
    title: id,
    culprit: "",
    level: "error",
    count,
    users: 1,
    firstSeen: "2026-11-01T00:00:00Z",
    lastSeen,
    permalink: null,
  });

  it("is null only when neither project answered", () => {
    expect(bothOrNull({ web: null, app: null })).toBeNull();
    expect(bothOrNull({ web: 1, app: null })).toEqual({ web: 1, app: null });
    expect(missingProjects({ web: 1, app: null })).toEqual(["app"]);
    expect(missingProjects({ web: 1, app: 2 })).toEqual([]);
  });

  it("sums the projects that answered and splits them by name", () => {
    const totals = { web: { last24h: 4 }, app: { last24h: 2 } };
    expect(sumProjects(totals, (t) => t.last24h)).toBe(6);
    expect(perProject(totals, (t) => t.last24h, String)).toBe("Web 4 · App 2");

    const webOnly = { web: { last24h: 4 }, app: null };
    expect(sumProjects(webOnly, (t) => t.last24h)).toBe(4);
    expect(perProject(webOnly, (t) => t.last24h, String)).toBe("Web 4 · App —");
    expect(sumProjects({ web: null, app: null }, () => 1)).toBeNull();
  });

  it("adds two daily series day by day", () => {
    expect(
      sumSeries(
        [
          { date: "2026-11-10", value: 2 },
          { date: "2026-11-11", value: 0 },
        ],
        [
          { date: "2026-11-10", value: 1 },
          { date: "2026-11-11", value: 3 },
        ],
      ),
    ).toEqual([
      { date: "2026-11-10", value: 3 },
      { date: "2026-11-11", value: 3 },
    ]);
  });

  it("merges both lists by events, keeping each row's project", () => {
    const { issues, missing } = mergeIssues(
      {
        web: [issue("web", "w1", 9), issue("web", "w2", 2)],
        app: [
          issue("app", "a1", 12),
          issue("app", "a2", 2, "2026-11-12T11:00:00Z"),
        ],
      },
      3,
    );
    expect(issues.map((i) => [i.project, i.id])).toEqual([
      ["app", "a1"],
      ["web", "w1"],
      // A tie goes to the one seen last.
      ["app", "a2"],
    ]);
    expect(missing).toEqual([]);
  });

  it("names the project that didn't answer instead of hiding it", () => {
    expect(
      mergeIssues({ web: [issue("web", "w1", 9)], app: null }, 10),
    ).toEqual({ issues: [issue("web", "w1", 9)], missing: ["app"] });
  });
});
