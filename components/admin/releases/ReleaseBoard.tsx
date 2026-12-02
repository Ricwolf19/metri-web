import { Suspense } from "react";

import { ResumeEmailButton } from "@/components/admin/releases/ResumeEmailButton";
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
  apkFileName,
  apkVersionOf,
  type ReleaseKind,
  versionOfTag,
} from "@/lib/releases/contract";
import {
  BOARD_RELEASES,
  type BoardRelease,
  type EmailState,
  holdText,
  type ReleaseTone,
  type StoredState,
} from "@/lib/releases/state";
import type {
  AppRelease,
  DeclaredRelease,
  ReleaseFiles,
} from "@/lib/releases/types";
import { mobileAppRepo } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * `/admin/releases`: a read-only status board. What the site serves, then
 * the newest releases on GitHub, each with its kind, files, whether it's
 * stored and served, how far its email got, and one action, "Resume email".
 * Section titles are static and render at once; only the bodies wait on
 * `board` (one live read, `readReleaseBoard`), each in its own Suspense.
 */

/** The app repo's release workflows: `release.yml` builds or publishes a
 * release and notifies the site; `release-finish.yml` (run by hand with a
 * tag) re-attaches its files and notifies again. */
const RELEASE_RUNS = `${mobileAppRepo}/actions/workflows/release.yml`;
const FINISH_RUNS = `${mobileAppRepo}/actions/workflows/release-finish.yml`;

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: ANALYTICS_TIME_ZONE,
});

const When = ({ iso }: { iso: string }) => (
  <time dateTime={iso}>{dateFormat.format(new Date(iso))}</time>
);

const count = (n: number) => n.toLocaleString("en-US");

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

const KIND: Record<ReleaseKind, string> = { apk: "APK", ota: "OTA" };

const KindBadge = ({ kind }: { kind: ReleaseKind }) => (
  <Badge variant="outline" className="border-ink-500/50 font-mono text-ink-200">
    {KIND[kind]}
  </Badge>
);

const ExternalLink = ({ href, label }: { href: string; label: string }) => (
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

/** A fingerprint is a long hash: its first characters tell runtimes apart. */
const Runtime = ({ value }: { value: string }) => (
  <code title={value} className="font-mono text-ink-200">
    {value.slice(0, 8)}
  </code>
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

const Served = ({ served }: { served: AppRelease | null }) => (
  <Panel>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="font-mono text-3xl font-bold text-ink-50">
        {served?.version ?? "None"}
      </p>
      {served ? <KindBadge kind={served.kind} /> : null}
    </div>
    <p className="mt-1 text-sm text-ink-400">
      {served ? (
        <>
          Published <When iso={served.publishedAt} /> · runtime{" "}
          <Runtime value={served.runtimeVersion} /> ·{" "}
          <ExternalLink href={served.releaseUrl} label={served.tag} />
        </>
      ) : (
        "No release known: the download page links GitHub's releases list."
      )}
    </p>
    {served?.kind === "ota" ? (
      <p className="mt-3 text-sm text-ink-300">
        The download page hands out{" "}
        <span className="font-mono">{apkFileName(apkVersionOf(served))}</span>,
        which takes this update on first launch.
      </p>
    ) : null}
  </Panel>
);

// ── Releases on GitHub ──────────────────────────────────────────────────

const FILES: { key: keyof ReleaseFiles; label: string }[] = [
  { key: "apk", label: "apk" },
  { key: "checksum", label: "sha256" },
  { key: "manifest", label: "release.json" },
];

const FileFlag = ({ present, label }: { present: boolean; label: string }) => (
  <li
    className={cn(
      "inline-flex h-5 items-center gap-1 font-mono text-xs",
      present ? "text-ink-200" : "text-ink-500",
    )}
  >
    {present ? (
      <CheckIcon size={14} className="text-brand" />
    ) : (
      <XIcon size={14} />
    )}
    {label}
    <span className="sr-only">{present ? "attached" : "missing"}</span>
  </li>
);

/** An OTA release carries release.json alone; its APK is an earlier
 * release's, named and linked here. */
const Files = ({
  files,
  declared,
}: {
  files: ReleaseFiles;
  declared: DeclaredRelease | null;
}) => {
  if (declared?.kind === "ota") {
    const apkVersion = versionOfTag(declared.apkTag) ?? declared.apkTag;
    return (
      <>
        <ul className="flex flex-wrap gap-x-3 gap-y-1">
          <FileFlag present={files.manifest} label="release.json" />
        </ul>
        <p className="mt-1 text-xs text-ink-400">
          APK from{" "}
          <ExternalLink
            href={`${mobileAppRepo}/releases/tag/${declared.apkTag}`}
            label={apkVersion}
          />
        </p>
      </>
    );
  }
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {FILES.map(({ key, label }) => (
        <FileFlag key={key} present={files[key]} label={label} />
      ))}
    </ul>
  );
};

const storedText = (stored: StoredState, served: boolean) => {
  if (stored === "unknown") return "Unknown: the database didn't answer";
  if (!stored) return "No";
  return served ? "Yes, and /api/latest-version serves it" : "Yes";
};

const Email = ({ email }: { email: EmailState }) => {
  switch (email.id) {
    case "unknown":
      return "Unknown";
    case "not_sent":
      return email.hold ? `Not sent: ${holdText(email.hold)}` : "Not sent";
    case "partial":
      return `Sent ${count(email.sent)} of ${count(email.total)}${email.hold ? `, held: ${holdText(email.hold)}` : ""}`;
    case "done":
      return (
        <>
          Done at <When iso={email.at} />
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

const ReleaseItem = ({ release }: { release: BoardRelease }) => (
  <li className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-5">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 className="font-mono text-lg font-semibold text-ink-50">
            {release.version}
          </h3>
          {release.declared ? <KindBadge kind={release.declared.kind} /> : null}
          <ToneBadge tone={release.state.tone}>{release.state.label}</ToneBadge>
        </div>
        <p className="mt-1 text-sm text-ink-400">
          Published <When iso={release.publishedAt} />
          {release.declared ? (
            <>
              {" "}
              · runtime <Runtime value={release.declared.runtimeVersion} />
            </>
          ) : null}
        </p>
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm">
          <ExternalLink href={release.releaseUrl} label="GitHub release" />
          <ExternalLink href={RELEASE_RUNS} label="Release runs" />
          <ExternalLink href={FINISH_RUNS} label="Release finish runs" />
        </p>
      </div>
      {release.email.id === "done" ? null : (
        <ResumeEmailButton
          tag={release.tag}
          version={release.version}
          blocked={release.blocked}
        />
      )}
    </div>
    <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-ink-700 pt-4 sm:grid-cols-3">
      <Fact term="Files">
        <Files files={release.files} declared={release.declared} />
      </Fact>
      <Fact term="Stored">{storedText(release.stored, release.served)}</Fact>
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
          GitHub didn&apos;t answer (it may be rate limiting this server;
          GITHUB_TOKEN lifts the limit). Reload in a minute.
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
          <ReleaseItem key={release.tag} release={release} />
        ))}
      </ul>
    </div>
  );
};

export const ReleaseBoard = ({ board }: { board: Promise<Board> }) => (
  <div className="space-y-10">
    <Section
      title="What the site serves"
      description="The release the download page and /api/latest-version hand out now: the newest one stored."
    >
      <Suspense fallback={<ServedSkeleton />}>
        <Await data={board}>{(b) => <Served served={b.served} />}</Await>
      </Suspense>
    </Section>
    <Section
      title="Releases on GitHub"
      description={`The newest ${BOARD_RELEASES} metri-v releases, read live from GitHub and app_release on every visit. Only the newest stable release is emailed, once, and only when its version went up. Times are ${ANALYTICS_ZONE_LABEL} time.`}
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
