import Link from "next/link";

import { fmt, Panel, Section } from "@/components/admin/ui";
import { Fact } from "@/components/admin/users/Fact";
import { USER_SECTIONS } from "@/components/admin/users/sections";
import {
  ClientChips,
  clientLabel,
  MethodPills,
  Tag,
  VerifiedState,
} from "@/components/admin/users/tags";
import { Ago, When } from "@/components/admin/users/time";
import {
  RoleTags,
  userHref,
  VERIFIED_LABEL,
} from "@/components/admin/users/UserIdentity";
import { Avatar } from "@/components/ui/Avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  AdminUserDetail,
  PeerAccount,
  PendingLink,
} from "@/lib/lists/user-detail";
import {
  BURST_MIN_SIGNUPS,
  BURST_WINDOW_MINUTES,
  formatSpan,
  METHOD_LABEL,
  plural,
  sessionsText,
} from "@/lib/lists/user-facts";

/**
 * `/admin/users/[id]`: one account in full, read-only. Who it is and how it
 * signs in, its signals with their hints spelled out (the list only has them
 * in tooltips), what it has used, every stored session, the accounts it
 * shares IPs or a sign-up burst with, its sign-in methods and any pending
 * email link. Section titles are static (`sections.ts`); `UserDetailSkeleton`
 * draws the same blocks under them while the read is on its way.
 */

const Quiet = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-ink-400">{children}</p>
);

// ── Who ─────────────────────────────────────────────────────────────────

/** Each client once, by its label and system ("Chrome · macOS"), newest
 * session first. */
const distinctClients = (detail: AdminUserDetail) => [
  ...new Map(
    detail.sessions.map((s) => [clientLabel(s.client), s.client]),
  ).values(),
];

const Identity = ({ detail }: { detail: AdminUserDetail }) => {
  const { user } = detail;
  return (
    <Panel>
      <div className="flex min-w-0 items-center gap-4">
        <Avatar
          name={user.name}
          email={user.email}
          image={user.image}
          verifiedLabel={user.emailVerified ? VERIFIED_LABEL : null}
          size="lg"
          className={
            user.image
              ? "border-ink-600"
              : "border-ink-600 bg-ink-700 text-ink-100"
          }
          surfaceClassName="bg-ink-800"
        />
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="min-w-0 truncate text-xl font-bold text-ink-50">
              {user.name || user.email}
            </h2>
            <RoleTags user={user} />
          </div>
          {user.name ? (
            <p className="truncate text-sm text-ink-400">{user.email}</p>
          ) : null}
          <p className="mt-0.5 truncate font-mono text-[11px] text-ink-500">
            {user.id}
          </p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-ink-700 pt-4 sm:grid-cols-2 lg:grid-cols-3">
        <Fact term="Sign-in">
          <MethodPills methods={user.methods} />
        </Fact>
        <Fact term="Email">
          <VerifiedState verified={user.emailVerified} />
        </Fact>
        <Fact term="Joined">
          <When iso={user.createdAt} />
        </Fact>
        <Fact term="First sign-in">
          {user.firstSignInAt && user.minutesToSignIn !== null ? (
            <>
              <When iso={user.firstSignInAt} className="block" />
              <span className="block text-xs text-ink-400">
                {user.minutesToSignIn < 1
                  ? "Right after joining"
                  : `${formatSpan(user.minutesToSignIn)} after joining`}
              </span>
            </>
          ) : (
            <span className="text-ink-500">No session on record</span>
          )}
        </Fact>
        <Fact term="Last seen">
          {user.lastSeenAt ? (
            <>
              <Ago iso={user.lastSeenAt} className="block" />
              <When
                iso={user.lastSeenAt}
                className="block text-xs text-ink-400"
              />
            </>
          ) : (
            <span className="text-ink-500">Never</span>
          )}
        </Fact>
        <Fact term="Sessions and IPs">
          <span className="block">{sessionsText(user)}</span>
          <span className="block text-xs text-ink-400">
            {user.sharedIpAccounts
              ? `Shared with ${plural(user.sharedIpAccounts, "other account")}`
              : "No IP shared with another account"}
          </span>
        </Fact>
        <Fact term="Clients" className="sm:col-span-2 lg:col-span-3">
          <ClientChips clients={distinctClients(detail)} withOs />
        </Fact>
      </dl>
    </Panel>
  );
};

// ── Signals ─────────────────────────────────────────────────────────────

const Signals = ({ detail }: { detail: AdminUserDetail }) =>
  detail.user.signals.length ? (
    <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {detail.user.signals.map((signal) => (
        <li
          key={signal.id}
          className="min-w-0 rounded-card border border-flame/25 bg-flame/5 p-4"
        >
          <p className="text-sm font-semibold text-flame">{signal.label}</p>
          <p className="mt-1 text-sm text-ink-300">{signal.hint}</p>
        </li>
      ))}
    </ul>
  ) : (
    <Panel>
      <Quiet>No signals: nothing about this account stands out.</Quiet>
    </Panel>
  );

// ── Activity ────────────────────────────────────────────────────────────

const Tile = ({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children?: React.ReactNode;
}) => (
  <div className="min-w-0 rounded-card border border-ink-600 bg-ink-800 p-4">
    <p className="font-mono text-[11px] leading-4 font-medium tracking-widest text-ink-500 uppercase">
      {label}
    </p>
    <p className="mt-1 font-mono text-2xl font-bold text-ink-50">{value}</p>
    <div className="mt-1 min-h-4 text-xs text-ink-400">{children}</div>
  </div>
);

const Last = ({ iso, prefix }: { iso: string | null; prefix: string }) =>
  iso ? (
    <>
      {prefix} <When iso={iso} />
    </>
  ) : null;

const Activity = ({ detail }: { detail: AdminUserDetail }) => {
  const { activity } = detail.user;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Tile label="Profile" value={activity.profile ? "Set" : "Not set"}>
        {activity.profile ? (
          <Last iso={detail.profileUpdatedAt} prefix="Updated" />
        ) : (
          "No body numbers saved"
        )}
      </Tile>
      <Tile label="Calculations" value={fmt(activity.calculations)}>
        <Last iso={detail.lastCalculationAt} prefix="Last" />
      </Tile>
      <Tile label="Quizzes" value={fmt(activity.quizzes)}>
        <Last iso={detail.lastQuizAt} prefix="Last" />
      </Tile>
      <Tile label="Roadmap" value={activity.roadmap ? "Started" : "None"}>
        <Last iso={detail.roadmapUpdatedAt} prefix="Updated" />
      </Tile>
      <Tile label="Favorites" value={fmt(activity.favorites)} />
      <Tile label="Synced rows" value={fmt(activity.syncedRows)}>
        {detail.syncedTables.length ? (
          <span className="font-mono [overflow-wrap:anywhere]">
            {detail.syncedTables
              .map((t) => `${t.table} ${fmt(t.rows)}`)
              .join(" · ")}
          </span>
        ) : null}
      </Tile>
    </div>
  );
};

// ── Sessions ────────────────────────────────────────────────────────────

/** When something expires, tagged once it has (on the database's clock,
 * at read time). */
const Expiry = ({ iso, expired }: { iso: string; expired: boolean }) => (
  <>
    <When iso={iso} className="block" />
    {expired ? (
      <span className="mt-0.5 block">
        <Tag>Expired</Tag>
      </span>
    ) : null}
  </>
);

const Sessions = ({ detail }: { detail: AdminUserDetail }) => {
  if (!detail.sessions.length)
    return (
      <Panel>
        <Quiet>No session on record.</Quiet>
      </Panel>
    );
  const shared = new Set(detail.sharedWith.flatMap((p) => p.ips));
  return (
    <>
      <Table frameClassName="my-0 bg-ink-800" className="min-w-[56rem]">
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>IP</TableHead>
            <TableHead>Started</TableHead>
            <TableHead>Last seen</TableHead>
            <TableHead>Expires</TableHead>
            <TableHead>User agent</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {detail.sessions.map((s) => (
            <TableRow key={s.id}>
              <TableCell>
                <ClientChips clients={[s.client]} withOs />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                {s.ip ? (
                  <span className="font-mono text-xs">{s.ip}</span>
                ) : (
                  <span className="text-ink-500">None</span>
                )}
                {s.ip && shared.has(s.ip) ? (
                  <span className="mt-0.5 block">
                    <Tag tone="flame">Shared</Tag>
                  </span>
                ) : null}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <When iso={s.createdAt} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <Ago iso={s.lastSeenAt} />
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <Expiry iso={s.expiresAt} expired={s.expired} />
              </TableCell>
              <TableCell className="max-w-[24rem] font-mono text-xs break-all text-ink-300">
                {s.userAgent ?? <span className="text-ink-500">None</span>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {detail.user.sessions > detail.sessions.length ? (
        <p className="mt-2 text-xs text-ink-400">
          The newest {fmt(detail.sessions.length)} of{" "}
          {plural(detail.user.sessions, "session")}.
        </p>
      ) : null}
    </>
  );
};

// ── Other accounts ──────────────────────────────────────────────────────

const Peers = ({
  peers,
  empty,
  detail,
}: {
  peers: PeerAccount[];
  empty: string;
  detail: (peer: PeerAccount) => React.ReactNode;
}) =>
  peers.length ? (
    <Panel className="p-0">
      <ul className="divide-y divide-ink-700">
        {peers.map((peer) => (
          <li
            key={peer.id}
            className="flex min-w-0 flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <span className="flex min-w-0 flex-col">
              <Link
                href={userHref(peer.id)}
                className="truncate rounded-sm text-sm font-medium text-ink-100 underline-offset-2 hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
              >
                {peer.name || peer.email}
              </Link>
              {peer.name ? (
                <span className="truncate text-xs text-ink-400">
                  {peer.email}
                </span>
              ) : null}
            </span>
            <span className="min-w-0 text-xs text-ink-400 sm:text-right">
              {detail(peer)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  ) : (
    <Panel>
      <Quiet>{empty}</Quiet>
    </Panel>
  );

// ── Sign-in methods and email links ─────────────────────────────────────

const Accounts = ({ detail }: { detail: AdminUserDetail }) =>
  detail.accounts.length ? (
    <Table frameClassName="my-0 bg-ink-800" className="min-w-[32rem]">
      <TableHeader>
        <TableRow>
          <TableHead>Method</TableHead>
          <TableHead>Linked</TableHead>
          <TableHead>Updated</TableHead>
          <TableHead>Note</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {detail.accounts.map((a) => (
          <TableRow key={`${a.provider}:${a.createdAt}`}>
            <TableCell>
              <Tag>{a.method ? METHOD_LABEL[a.method] : a.provider}</Tag>
            </TableCell>
            <TableCell className="whitespace-nowrap">
              <When iso={a.createdAt} />
            </TableCell>
            <TableCell className="whitespace-nowrap">
              <When iso={a.updatedAt} />
            </TableCell>
            <TableCell className="text-ink-400">
              {a.method === "email"
                ? a.hasPassword
                  ? "Password set"
                  : "No password stored"
                : ""}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ) : (
    <Panel>
      <Quiet>No sign-in method on record.</Quiet>
    </Panel>
  );

const LINK_KIND: Record<PendingLink["kind"], string> = {
  reset: "Password reset",
  delete: "Account deletion",
};

const PendingLinks = ({ detail }: { detail: AdminUserDetail }) =>
  detail.pendingLinks.length ? (
    <Table frameClassName="my-0 bg-ink-800" className="min-w-[32rem]">
      <TableHeader>
        <TableRow>
          <TableHead>Link</TableHead>
          <TableHead>Sent</TableHead>
          <TableHead>Expires</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {detail.pendingLinks.map((link) => (
          <TableRow key={`${link.kind}:${link.createdAt}`}>
            <TableCell>{LINK_KIND[link.kind]}</TableCell>
            <TableCell className="whitespace-nowrap">
              <When iso={link.createdAt} />
            </TableCell>
            <TableCell className="whitespace-nowrap">
              <Expiry iso={link.expiresAt} expired={link.expired} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ) : (
    <Panel>
      <Quiet>No reset or deletion link pending.</Quiet>
    </Panel>
  );

// ── The page ────────────────────────────────────────────────────────────

export const UserDetail = ({ detail }: { detail: AdminUserDetail }) => (
  <div className="space-y-10">
    <Identity detail={detail} />
    <Section {...USER_SECTIONS.signals}>
      <Signals detail={detail} />
    </Section>
    <Section {...USER_SECTIONS.activity}>
      <Activity detail={detail} />
    </Section>
    <Section {...USER_SECTIONS.sessions}>
      <Sessions detail={detail} />
    </Section>
    <Section
      title="Accounts on the same IPs"
      description="Other accounts with a session on any of this account's IP addresses, and the addresses they share."
    >
      <Peers
        peers={detail.sharedWith}
        empty="No other account has signed in from these addresses."
        detail={(peer) => (
          <span className="font-mono [overflow-wrap:anywhere]">
            {peer.ips.join(", ")}
          </span>
        )}
      />
    </Section>
    <Section
      title="Joined in the same burst"
      description={`The other sign-ups in the busiest ${BURST_WINDOW_MINUTES}-minute window this account joined in, when it held ${BURST_MIN_SIGNUPS} or more.`}
    >
      <Peers
        peers={detail.burstPeers}
        empty="No burst: it joined apart from other sign-ups."
        detail={(peer) => (
          <>
            Joined <When iso={peer.createdAt} />
          </>
        )}
      />
    </Section>
    <Section
      title="Sign-in methods"
      description="The account rows Better Auth keeps, one per method. Email is a password; Google and GitHub are linked providers."
    >
      <Accounts detail={detail} />
    </Section>
    <Section
      title="Pending email links"
      description="Password reset and account deletion links still stored. Verification links are signed and never stored, so they can't show here."
    >
      <PendingLinks detail={detail} />
    </Section>
  </div>
);
