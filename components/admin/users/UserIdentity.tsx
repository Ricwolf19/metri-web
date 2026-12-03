import Link from "next/link";

import { Tag } from "@/components/admin/users/tags";
import { Avatar } from "@/components/ui/Avatar";
import type { AdminUserRow } from "@/lib/lists/user-facts";
import { cn } from "@/lib/utils";

/** A user's admin page. */
export const userHref = (id: string) =>
  `/admin/users/${encodeURIComponent(id)}`;

/** The avatar's badge reads "Email verified": the only "verified" there is. */
export const VERIFIED_LABEL = "Email verified";

type Identity = Pick<
  AdminUserRow,
  "id" | "name" | "email" | "image" | "emailVerified" | "role" | "plan"
>;

/** Admin and Premium, as tags beside a name. */
export const RoleTags = ({ user }: { user: Identity }) => (
  <>
    {user.role === "admin" ? <Tag>Admin</Tag> : null}
    {user.plan === "premium" ? <Tag tone="brand">Premium</Tag> : null}
  </>
);

/**
 * Who a row is: the avatar (the verified badge when the address is
 * confirmed), the name linking to the user's page, the email under it (or
 * the email alone for a nameless account). Both lines truncate, so a long
 * address never widens the column.
 */
export const UserIdentity = ({
  user,
  surfaceClassName = "bg-ink-800",
  className,
}: {
  user: Identity;
  /** The colour behind the avatar, cut around its badge. */
  surfaceClassName?: string;
  className?: string;
}) => (
  <span className={cn("flex min-w-0 items-center gap-3", className)}>
    <Avatar
      name={user.name}
      email={user.email}
      image={user.image}
      verifiedLabel={user.emailVerified ? VERIFIED_LABEL : null}
      className={
        user.image ? "border-ink-600" : "border-ink-600 bg-ink-700 text-ink-100"
      }
      surfaceClassName={surfaceClassName}
    />
    <span className="flex min-w-0 flex-col">
      <span className="flex min-w-0 items-center gap-1.5">
        <Link
          href={userHref(user.id)}
          className="truncate rounded-sm font-medium text-ink-100 underline-offset-2 hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
        >
          {user.name || user.email}
        </Link>
        <RoleTags user={user} />
      </span>
      {user.name ? (
        <span className="truncate text-xs text-ink-400">{user.email}</span>
      ) : null}
    </span>
  </span>
);
