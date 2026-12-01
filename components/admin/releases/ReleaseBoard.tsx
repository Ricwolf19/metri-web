import { Suspense } from "react";

import { SyncReleaseButton } from "@/components/admin/releases/SyncReleaseButton";
import { Await, Placeholder } from "@/components/admin/ui";
import { CheckIcon, ExternalLinkIcon, XIcon } from "@/components/icons";
import {
  ReleaseListSkeleton,
  ServedSkeleton,
} from "@/components/skeletons/ReleasesSkeleton";
import { Badge } from "@/components/ui/badge";
import { SkeletonScreen } from "@/components/ui/Skeleton";
import {
  ANALYTICS_TIME_ZONE,
  ANALYTICS_ZONE_LABEL,
} from "@/lib/analytics/range";
import type { ReleaseBoard as Board } from "@/lib/releases/board";
import {
  BOARD_RELEASES,
  type BoardRelease,
  type EmailState,
  type ReleaseTone,
  type SiteStatus,
  type StoredState,
} from "@/lib/releases/state";
import type {
  AppRelease,
  ManifestCheck,
  ReleaseFiles,
} from "@/lib/releases/types";
import { cn } from "@/lib/utils";

/**
 * `/admin/releases`: what the site serves, then the newest releases on
 * GitHub with one plain state each and a "Sync and send" button. Section
 * titles are static and render at once; only the bodies wait on `board`
 * (one live read, `readReleaseBoard`), each in its own Suspense.
 */

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: ANALYTICS_TIME_ZONE,
});

const When = ({ iso }: { iso: string }) => (
  <time dateTime={iso}>{dateFormat.format(new Date(iso))}</time>
);

const TONE: Record<ReleaseTone, string> = {
  quiet: "border-ink-600 text-ink-300",
  attention: "border-flame/40 text-flame",
  error: "border-red-400/40 text-red-400",
  done: "border-brand/40 text-brand",
};

const ToneBadge = ({
  tone,
  children,
}: {
  tone: ReleaseTone;
  children: React.ReactNode;
}) => (
  <Badge
    variant="outline"
    className={cn("max-w-full font-mono [overflow-wrap:anywhere]", TONE[tone])}
  >
    {children}
  </Badge>
);

const GithubLink = ({ href, label }: { href: string; label: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer noopener"
    className="inline-flex items-center gap-1 text-ink-300 underline-offset-2 hover:text-brand hover:underline"
  >
    {label}
    <ExternalLinkIcon size={12} />
  </a>
);

const Panel = ({ children }: { children: React.ReactNode }) => (
  <div className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5">
    {children}
  </div>
);

const Section = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => (
  <section className="min-w-0">
    <h2 className="text-base font-semibold text-ink-100">{title}</h2>
    <p className="mt-1 max-w-2xl text-sm text-ink-400">{description}</p>
    <div className="mt-4">{children}</div>
  </section>
);

// ── What the site serves ────────────────────────────────────────────────

const SITE: Record<SiteStatus["id"], { label: string; tone: ReleaseTone }> = {
  unknown: { label: "Can't compare", tone: "quiet" },
  no_complete: { label: "No release ready", tone: "quiet" },
  behind: { label: "Behind", tone: "attention" },
  current: { label: "Up to date", tone: "done" },
};

const siteSentence = (site: SiteStatus, served: AppRelease | null): string => {
  switch (site.id) {
    case "unknown":
      return "GitHub didn't answer, so this can't be compared with its releases. Reload in a minute.";
    case "no_complete":
      return `None of the newest ${BOARD_RELEASES} releases on GitHub has all its files and a release.json that passes.`;
    case "behind":
      return `${site.latest} has all its files on GitHub, but the site ${served ? `still serves ${served.version}` : "serves no release"}. Sync and send it below.`;
    case "current":
      return `The newest release on GitHub with all its files.${site.waiting ? ` ${site.waiting} is newer but isn't ready to sync yet.` : ""}`;
  }
};

const Served = ({ board }: { board: Board }) => {
  const { served, site } = board;
  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-mono text-3xl font-bold text-ink-50">
          {served?.version ?? "None"}
        </p>
        <ToneBadge tone={SITE[site.id].tone}>{SITE[site.id].label}</ToneBadge>
      </div>
      <p className="mt-1 text-sm text-ink-400">
        {served ? (
          <>
            Published <When iso={served.publishedAt} /> ·{" "}
            <GithubLink href={served.releaseUrl} label={served.tag} />
          </>
        ) : (
          "No release known: the download page links GitHub's releases list."
        )}
      </p>
      <p className="mt-3 text-sm text-ink-300">{siteSentence(site, served)}</p>
    </Panel>
  );
};

// ── Releases on GitHub ──────────────────────────────────────────────────

const FILES: { key: keyof ReleaseFiles; label: string }[] = [
  { key: "apk", label: "apk" },
  { key: "checksum", label: "sha256" },
  { key: "manifest", label: "release.json" },
];

const Files = ({ files }: { files: ReleaseFiles }) => (
  <ul className="flex flex-wrap gap-x-3 gap-y-1">
    {FILES.map(({ key, label }) => (
      <li
        key={key}
        className={cn(
          "inline-flex h-5 items-center gap-1 font-mono text-xs",
          files[key] ? "text-ink-200" : "text-ink-500",
        )}
      >
        {files[key] ? (
          <CheckIcon size={14} className="text-brand" />
        ) : (
          <XIcon size={14} />
        )}
        {label}
        <span className="sr-only">{files[key] ? "attached" : "missing"}</span>
      </li>
    ))}
  </ul>
);

const MANIFEST: Record<ManifestCheck, string> = {
  valid: "Passes the webhook's check",
  invalid: "Fails the webhook's check",
  unreadable: "Couldn't be read from GitHub",
  unchecked: "Checked once all three files are attached",
};

const storedText = (stored: StoredState) =>
  stored === "unknown"
    ? "Unknown: the database didn't answer"
    : stored
      ? "Yes, in app_release"
      : "No";

const Email = ({ email }: { email: EmailState }) => {
  switch (email.id) {
    case "unknown":
      return "Unknown";
    case "not_started":
      return "Not started";
    case "in_progress":
      return "In progress: some batches went out";
    case "sent":
      return (
        <>
          Sent <When iso={email.at} />
        </>
      );
  }
};

const Fact = ({
  term,
  children,
}: {
  term: string;
  children: React.ReactNode;
}) => (
  <div className="min-w-0">
    <dt className="font-mono text-[11px] leading-4 font-medium tracking-widest text-ink-500 uppercase">
      {term}
    </dt>
    <dd className="mt-1 text-sm text-ink-200">{children}</dd>
  </div>
);

/** The version the site serves when it is newer than `release`: its email
 * would announce an older version. */
const newerServed = (release: BoardRelease, served: AppRelease | null) =>
  served &&
  served.tag !== release.tag &&
  Date.parse(served.publishedAt) > Date.parse(release.publishedAt)
    ? served.version
    : null;

const ReleaseItem = ({
  release,
  served,
}: {
  release: BoardRelease;
  served: AppRelease | null;
}) => (
  <li className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="font-mono text-lg font-semibold text-ink-50">
            {release.version}
          </h3>
          <ToneBadge tone={release.state.tone}>{release.state.label}</ToneBadge>
        </div>
        <p className="mt-1 text-sm text-ink-400">
          Published <When iso={release.publishedAt} /> ·{" "}
          <GithubLink href={release.releaseUrl} label="GitHub" />
        </p>
      </div>
      <SyncReleaseButton
        tag={release.tag}
        version={release.version}
        blocked={release.blocked}
        sent={release.email.id === "sent"}
        newerServed={newerServed(release, served)}
      />
    </div>
    <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-ink-700 pt-4 sm:grid-cols-2 xl:grid-cols-4">
      <Fact term="Files">
        <Files files={release.files} />
      </Fact>
      <Fact term="release.json">{MANIFEST[release.manifest]}</Fact>
      <Fact term="Stored">{storedText(release.stored)}</Fact>
      <Fact term="Email">
        <Email email={release.email} />
      </Fact>
    </dl>
  </li>
);

const ReleaseList = ({ board }: { board: Board }) => {
  if (!board.releases)
    return (
      <Panel>
        <Placeholder>
          GitHub didn&apos;t answer (it may be rate limiting this server).
          Reload in a minute.
        </Placeholder>
      </Panel>
    );
  if (board.releases.length === 0)
    return (
      <Panel>
        <Placeholder>No metri-v releases on GitHub yet.</Placeholder>
      </Panel>
    );
  return (
    <div className="space-y-3">
      {board.dbAnswered ? null : (
        <p
          role="note"
          className="rounded-card border border-flame/30 bg-flame/5 px-4 py-3 text-sm text-ink-200"
        >
          The database didn&apos;t answer, so whether each release is stored and
          emailed is unknown.
        </p>
      )}
      <ul className="space-y-3">
        {board.releases.map((release) => (
          <ReleaseItem
            key={release.tag}
            release={release}
            served={board.served}
          />
        ))}
      </ul>
    </div>
  );
};

export const ReleaseBoard = ({ board }: { board: Promise<Board> }) => (
  <div className="space-y-10">
    <Section
      title="What the site serves"
      description="The version the download page and /api/latest-version hand out now, against GitHub's newest release with all its files."
    >
      <Suspense fallback={<ServedSkeleton />}>
        <Await data={board}>{(b) => <Served board={b} />}</Await>
      </Suspense>
    </Section>
    <Section
      title="Releases on GitHub"
      description={`The newest ${BOARD_RELEASES} metri-v releases, read live from GitHub and app_release on every visit. Times are ${ANALYTICS_ZONE_LABEL} time.`}
    >
      <Suspense
        fallback={
          <SkeletonScreen label="Loading releases…">
            <ReleaseListSkeleton />
          </SkeletonScreen>
        }
      >
        <Await data={board}>{(b) => <ReleaseList board={b} />}</Await>
      </Suspense>
    </Section>
  </div>
);
