import { Ago, When } from "@/components/admin/users/time";
import {
  type AdminUserRow,
  firstSignInText,
  sessionsText,
} from "@/lib/lists/user-facts";

/**
 * Two-line cells of the users table: the headline value over a quiet line of
 * context. Each line truncates on its own.
 */

const Second = ({ children }: { children: React.ReactNode }) => (
  <span className="block truncate text-xs text-ink-400">{children}</span>
);

/** The day it joined, then how soon it first signed in. */
export const JoinedCell = ({ user }: { user: AdminUserRow }) => (
  <span className="block min-w-0">
    <When
      iso={user.createdAt}
      date
      className="block truncate text-sm text-ink-200"
    />
    <Second>{firstSignInText(user)}</Second>
  </span>
);

/** When it was last seen, then its sessions and IPs. */
export const LastSeenCell = ({ user }: { user: AdminUserRow }) => (
  <span className="block min-w-0">
    {user.lastSeenAt ? (
      <Ago
        iso={user.lastSeenAt}
        className="block truncate text-sm text-ink-200"
      />
    ) : (
      <span className="block text-sm text-ink-500">Never</span>
    )}
    <Second>{sessionsText(user)}</Second>
  </span>
);
