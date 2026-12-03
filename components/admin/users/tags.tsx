import { CheckIcon } from "@/components/icons";
import type { ClientInfo, ClientKind } from "@/lib/lists/user-agent";
import {
  activityItems,
  METHOD_LABEL,
  type SignInMethod,
  type UserActivity,
} from "@/lib/lists/user-facts";
import { cn } from "@/lib/utils";

/**
 * The small pieces the users list, its phone cards and a user's page share:
 * mono pills for the machine facts (methods, clients, role, plan), the
 * verified state and the activity line. Pills never wrap inside; a row of
 * them wraps between pills.
 */

const TONES = {
  quiet: "border-ink-600 text-ink-300",
  brand: "border-brand/35 text-brand",
  flame: "border-flame/35 text-flame",
} as const;

export type TagTone = keyof typeof TONES;

export const Tag = ({
  tone = "quiet",
  title,
  children,
}: {
  tone?: TagTone;
  title?: string;
  children: React.ReactNode;
}) => (
  <span
    title={title}
    className={cn(
      "inline-block max-w-full shrink-0 truncate rounded-full border px-2 py-px align-middle font-mono text-[11px] leading-4",
      TONES[tone],
    )}
  >
    {children}
  </span>
);

const Tags = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <span className={cn("flex min-w-0 flex-wrap gap-1", className)}>
    {children}
  </span>
);

/** How the account signs in: Email (a password), Google, GitHub. */
export const MethodPills = ({ methods }: { methods: SignInMethod[] }) =>
  methods.length ? (
    <Tags>
      {methods.map((m) => (
        <Tag key={m}>{METHOD_LABEL[m]}</Tag>
      ))}
    </Tags>
  ) : (
    <span className="text-xs text-ink-500">None</span>
  );

const CLIENT_TONE: Record<ClientKind, TagTone> = {
  "android-app": "brand",
  "ios-app": "brand",
  browser: "quiet",
  script: "flame",
  unknown: "quiet",
};

/** A browser's label with its system, when known: "Chrome · macOS". */
export const clientLabel = (client: ClientInfo) =>
  client.os ? `${client.label} · ${client.os}` : client.label;

/** The clients behind an account's sessions: the app in brand, scripts in
 * flame, browsers and the rest quiet. */
export const ClientChips = ({
  clients,
  withOs = false,
}: {
  clients: ClientInfo[];
  /** Name each browser's system too (the user's page). */
  withOs?: boolean;
}) =>
  clients.length ? (
    <Tags>
      {clients.map((c) => (
        <Tag
          key={`${c.kind}:${c.label}`}
          tone={CLIENT_TONE[c.kind]}
          title={clientLabel(c)}
        >
          {withOs ? clientLabel(c) : c.label}
        </Tag>
      ))}
    </Tags>
  ) : (
    <span className="text-xs text-ink-500">None</span>
  );

/** Whether the address was confirmed: the same check the avatar's badge
 * draws, spelled out. */
export const VerifiedState = ({ verified }: { verified: boolean }) =>
  verified ? (
    <span className="inline-flex items-center gap-1 text-sm text-brand">
      <CheckIcon size={14} aria-hidden />
      Verified
    </span>
  ) : (
    <span className="text-sm text-ink-400">Unverified</span>
  );

/** What the account has used, as one quiet line; "None" when nothing. */
export const ActivitySummary = ({
  activity,
  className,
}: {
  activity: UserActivity;
  className?: string;
}) => {
  const items = activityItems(activity);
  return items.length ? (
    <span className={cn("text-sm text-ink-200", className)}>
      {items.join(" · ")}
    </span>
  ) : (
    <span className={cn("text-sm text-ink-500", className)}>None</span>
  );
};
