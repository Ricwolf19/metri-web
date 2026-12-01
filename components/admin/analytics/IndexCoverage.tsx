import { Suspense } from "react";

import { ConnectHint, SimulatedBadge } from "@/components/admin/SourceCard";
import { Await, Card, fmt, Placeholder } from "@/components/admin/ui";
import { CardBody } from "@/components/skeletons/AdminCardSkeleton";
import { Disclosure } from "@/components/ui/disclosure";
import {
  canonicalMismatch,
  coverageGroups,
  type Inspection,
  isIndexed,
  pageLabel,
} from "@/lib/analytics/search";
import {
  type CoverageSweep,
  getIndexCoverage,
} from "@/lib/analytics/search-console";
import { sourceMode } from "@/lib/analytics/sources";
import { cn, siteUrl } from "@/lib/utils";

const ago = (iso: string | null) => {
  if (!iso) return "never crawled";
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  return days <= 0 ? "crawled today" : `crawled ${days} d ago`;
};

const UrlRow = ({ i }: { i: Inspection }) => (
  <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-1.5">
    <a
      href={i.url}
      target="_blank"
      rel="noreferrer noopener"
      className="min-w-0 truncate font-mono text-xs text-ink-100 hover:text-brand"
    >
      {pageLabel(i.url, siteUrl)}
    </a>
    <span className="shrink-0 font-mono text-[11px] text-ink-500">
      {ago(i.lastCrawl)}
      {canonicalMismatch(i) ? " · Google picked another canonical" : ""}
    </span>
  </li>
);

const Sweep = ({ sweep }: { sweep: CoverageSweep | null }) => {
  if (!sweep)
    return (
      <Placeholder>
        URL Inspection didn&apos;t answer. The service account needs to be a
        user on the Search Console property.
      </Placeholder>
    );
  const indexed = sweep.inspections.filter(isIndexed).length;
  return (
    <div className="space-y-3">
      <p className="font-mono text-xs text-ink-300">
        {fmt(indexed)} of {fmt(sweep.total)} indexed
        {sweep.failed ? ` · ${fmt(sweep.failed)} didn't answer` : ""}
      </p>
      <ul className="space-y-2">
        {coverageGroups(sweep.inspections).map((g) => (
          <li key={g.coverage}>
            <Disclosure className="rounded-lg border border-ink-700 bg-ink-850/60">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      g.indexed ? "bg-lime-400" : "bg-flame",
                    )}
                  />
                  <span className="truncate text-sm text-ink-100">
                    {g.coverage}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-sm text-ink-300">
                  {fmt(g.urls.length)}
                </span>
              </summary>
              <ul className="divide-y divide-ink-700 border-t border-ink-700 px-3">
                {g.urls.map((i) => (
                  <UrlRow key={i.url} i={i} />
                ))}
              </ul>
            </Disclosure>
          </li>
        ))}
      </ul>
    </div>
  );
};

/**
 * Every sitemap URL through the URL Inspection API, grouped the way the Page
 * indexing report groups them ("Discovered - currently not indexed"…), but
 * per URL with its last crawl. Each answer is cached a day, so a full sweep
 * costs one quota unit per URL per day. The frame renders at once; the sweep
 * streams on its own (a cold one takes a while), its grey groups captioned
 * with what is happening.
 */
export const IndexCoverage = () => {
  const mode = sourceMode("gsc");
  return (
    <Card
      title="Index coverage"
      subtitle="URL Inspection on every sitemap URL · refreshed daily"
      info="search.coverage"
      aside={mode === "simulated" ? <SimulatedBadge /> : null}
    >
      {mode === "off" ? (
        <ConnectHint source="gsc" />
      ) : (
        <Suspense
          fallback={
            <div className="space-y-3">
              <p className="font-mono text-xs text-ink-400">
                Inspecting every sitemap URL…
              </p>
              <CardBody shape="coverage" rows={4} />
            </div>
          }
        >
          <Await data={getIndexCoverage()}>
            {(sweep) => <Sweep sweep={sweep} />}
          </Await>
        </Suspense>
      )}
    </Card>
  );
};
