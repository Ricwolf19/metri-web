import { BarList } from "@/components/admin/charts/BarList";
import { TrendTabs } from "@/components/admin/charts/TrendTabs";
import { SourceCard, SourceNotice } from "@/components/admin/SourceCard";
import { StatGrid } from "@/components/admin/StatGrid";
import { fmt } from "@/components/admin/ui";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatInstant, formatMetric } from "@/lib/analytics/format";
import { type AnalyticsWindow, fillDays } from "@/lib/analytics/range";
import {
  deviceName,
  type Opportunity,
  pageLabel,
  type SearchRow,
  type Sitemap,
  sitemapStatus,
  strikingDistance,
  underperforming,
} from "@/lib/analytics/search";
import { getSitemaps, querySearch } from "@/lib/analytics/search-console";
import { sourceMode } from "@/lib/analytics/sources";
import { absoluteUrl, cn, siteUrl } from "@/lib/utils";

const num = "text-right font-mono tabular-nums";

/** A day with no impressions has no position; the line holds the last one
 * instead of diving to zero (which would read as "ranked first"). */
const carryForward = (points: { date: string; value: number }[]) => {
  let last = 0;
  return points.map((p) => {
    if (p.value > 0) last = p.value;
    return { date: p.date, value: p.value > 0 ? p.value : last };
  });
};

/** A Search Console page URL as the table prints it (see `pageLabel`). */
const page = (url: string) => pageLabel(url, siteUrl);

const RowsTable = ({
  rows,
  label,
  gain,
  format = (key) => key,
}: {
  rows: (SearchRow | Opportunity)[];
  label: string;
  gain?: string;
  /** How the row's key prints (a page URL as its path). */
  format?: (key: string) => string;
}) => (
  <Table frameClassName="my-0">
    <TableHeader>
      <TableRow>
        <TableHead>{label}</TableHead>
        <TableHead className="text-right">Clicks</TableHead>
        <TableHead className="text-right">Impr.</TableHead>
        <TableHead className="text-right">CTR</TableHead>
        <TableHead className="text-right">Pos.</TableHead>
        {gain ? <TableHead className="text-right">{gain}</TableHead> : null}
      </TableRow>
    </TableHeader>
    <TableBody>
      {rows.map((r) => (
        <TableRow key={r.keys.join("|")}>
          <TableCell
            className="max-w-72 truncate text-ink-100"
            title={r.keys[0]}
          >
            {format(r.keys[0] ?? "")}
          </TableCell>
          <TableCell className={num}>{fmt(r.clicks)}</TableCell>
          <TableCell className={num}>{fmt(r.impressions)}</TableCell>
          <TableCell className={num}>
            {formatMetric(r.ctr, "percent")}
          </TableCell>
          <TableCell className={num}>
            {formatMetric(r.position, "position")}
          </TableCell>
          {gain && "gain" in r ? (
            <TableCell className={cn(num, "text-lime-400")}>
              +{fmt(r.gain)}
            </TableCell>
          ) : null}
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const STATUS_LABEL: Record<ReturnType<typeof sitemapStatus>, string> = {
  errors: "Errors",
  pending: "Pending",
  warnings: "Warnings",
  ok: "OK",
};

const SitemapsTable = ({ sitemaps }: { sitemaps: Sitemap[] }) => (
  <Table frameClassName="my-0">
    <TableHeader>
      <TableRow>
        <TableHead>Sitemap</TableHead>
        <TableHead>Status</TableHead>
        <TableHead className="text-right">URLs</TableHead>
        <TableHead>Last read</TableHead>
        <TableHead>Submitted</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {sitemaps.map((s) => {
        const status = sitemapStatus(s);
        return (
          <TableRow key={s.path}>
            <TableCell className="font-mono text-xs text-ink-100">
              {page(s.path)}
              {s.isIndex ? " (index)" : ""}
            </TableCell>
            <TableCell
              className={cn(
                "font-mono text-xs",
                status === "ok" ? "text-lime-400" : "text-flame",
              )}
            >
              {STATUS_LABEL[status]}
              {s.errors > 0 ? ` · ${s.errors}` : ""}
            </TableCell>
            <TableCell className={num}>{fmt(s.submitted)}</TableCell>
            <TableCell className="text-xs">
              {formatInstant(s.lastDownloaded)}
            </TableCell>
            <TableCell className="text-xs">
              {formatInstant(s.lastSubmitted)}
            </TableCell>
          </TableRow>
        );
      })}
    </TableBody>
  </Table>
);

/** The totals of a window Google has no row for: every number zero. */
const NO_SEARCH: SearchRow = {
  keys: [],
  clicks: 0,
  impressions: 0,
  ctr: 0,
  position: 0,
};

const byClicks = (a: SearchRow, b: SearchRow) =>
  b.clicks - a.clicks || b.impressions - a.impressions;

/**
 * Search Console: how Google Search sends people here. Final data only, so
 * the window ends about three days back (the page says so). Opportunities
 * rank the queries where a title or a little more content would earn clicks
 * the impressions already show.
 *
 * Not async: every read starts here and is awaited inside its own card (the
 * 1,000 queries once, for three cards), so labels and titles are on screen
 * while the numbers load. The page keys the panel by its window, so a new
 * range shows the loaders again.
 */
export const SearchPanel = ({ window }: { window: AnalyticsWindow }) => {
  if (sourceMode("gsc") === "off") return <SourceNotice source="gsc" />;

  const queries = querySearch(window, ["query"], 1000);
  const daily = querySearch(window, ["date"], window.days + 1);
  const series = (rows: SearchRow[] | null, pick: (r: SearchRow) => number) =>
    fillDays(
      window,
      new Map((rows ?? []).map((r) => [r.keys[0] ?? "", pick(r)])),
    );

  return (
    <div className="space-y-6">
      <SourceNotice source="gsc" />
      <StatGrid
        data={querySearch(window).then((rows) =>
          rows ? (rows[0] ?? NO_SEARCH) : null,
        )}
        failed="Search Console didn't answer. Try again in a minute."
        stats={[
          { label: "Clicks", info: "search.clicks", value: (t) => t.clicks },
          {
            label: "Impressions",
            info: "search.impressions",
            value: (t) => t.impressions,
          },
          {
            label: "CTR",
            info: "search.ctr",
            value: (t) => t.ctr,
            format: "percent",
            hint: "Clicks per impression",
          },
          {
            label: "Average position",
            info: "search.position",
            value: (t) => (t.impressions > 0 ? t.position : null),
            format: "position",
            hint: "Lower is better",
          },
        ]}
      />

      <SourceCard
        source="gsc"
        data={daily}
        title="Search performance"
        subtitle="Google Search by day, Pacific time"
        info="search.daily"
        skeleton="trend"
      >
        {(rows) => (
          <TrendTabs
            views={[
              {
                id: "clicks",
                label: "Clicks",
                points: series(rows, (r) => r.clicks),
              },
              {
                id: "impressions",
                label: "Impressions",
                points: series(rows, (r) => r.impressions),
              },
              {
                id: "ctr",
                label: "CTR",
                points: series(rows, (r) => r.ctr),
                format: "percent",
                aggregate: "mean",
              },
              {
                id: "position",
                label: "Position",
                points: carryForward(series(rows, (r) => r.position)),
                format: "position",
                aggregate: "mean",
                lowerIsBetter: true,
              },
            ]}
          />
        )}
      </SourceCard>

      <SourceCard
        source="gsc"
        data={queries}
        title="Top queries"
        subtitle="By clicks · Google withholds rare queries for privacy, so these don't add up to the total"
        info="search.queries"
        skeleton="table"
        rows={8}
        empty="No query has an impression in this range yet."
      >
        {(rows) => (
          <RowsTable
            rows={[...rows].sort(byClicks).slice(0, 15)}
            label="Query"
          />
        )}
      </SourceCard>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SourceCard
          source="gsc"
          data={queries.then((q) => (q ? underperforming(q) : null))}
          title="Seen, not clicked"
          subtitle="Page one, under half the usual click-through: rewrite the title and description"
          info="search.underperforming"
          skeleton="table"
          empty="No page-one query is falling short of its click-through. Good."
        >
          {(rows) => <RowsTable rows={rows} label="Query" gain="Missed" />}
        </SourceCard>
        <SourceCard
          source="gsc"
          data={queries.then((q) => (q ? strikingDistance(q) : null))}
          title="Striking distance"
          subtitle="Ranking 8–20: a stronger page could move these onto page one"
          info="search.striking"
          skeleton="table"
          empty="Nothing ranks between 8 and 20 yet."
        >
          {(rows) => <RowsTable rows={rows} label="Query" gain="At #3" />}
        </SourceCard>
      </div>

      <SourceCard
        source="gsc"
        data={querySearch(window, ["page"], 25)}
        title="Top pages"
        subtitle="By clicks · each URL as Google reports it, so a www, http or #section address is its own row"
        info="search.pages"
        skeleton="table"
        rows={8}
      >
        {(rows) => <RowsTable rows={rows} label="Page" format={page} />}
      </SourceCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SourceCard
          source="gsc"
          data={querySearch(window, ["country"], 10)}
          title="Countries"
          subtitle="Clicks"
          info="search.countries"
          skeleton="bars-hint"
          rows={10}
        >
          {(rows) => (
            <BarList
              items={rows.map((r) => ({
                label: (r.keys[0] ?? "").toUpperCase(),
                value: r.clicks,
                hint: `${fmt(r.impressions)} impr. · pos. ${formatMetric(r.position, "position")}`,
              }))}
            />
          )}
        </SourceCard>
        <SourceCard
          source="gsc"
          data={querySearch(window, ["device"], 3)}
          title="Devices"
          subtitle="Clicks"
          info="search.devices"
          skeleton="bars-hint"
          rows={3}
        >
          {(rows) => (
            <BarList
              items={rows.map((r) => ({
                label: deviceName(r.keys[0] ?? ""),
                value: r.clicks,
                hint: `${fmt(r.impressions)} impr. · ${formatMetric(r.ctr, "percent")} CTR`,
              }))}
            />
          )}
        </SourceCard>
      </div>

      <SourceCard
        source="gsc"
        data={getSitemaps()}
        title="Sitemaps"
        subtitle="What Search Console has on file"
        info="search.sitemaps"
        skeleton="table"
        rows={1}
        empty={`No sitemap on file. Submit ${absoluteUrl("/sitemap.xml")} in Search Console.`}
      >
        {(list) => <SitemapsTable sitemaps={list} />}
      </SourceCard>
    </div>
  );
};
