import Link from "next/link";

import { UserRowActions } from "@/components/admin/UserRowActions";
import { Fact } from "@/components/admin/users/Fact";
import { SignalChips } from "@/components/admin/users/SignalChips";
import {
  ActivitySummary,
  ClientChips,
  MethodPills,
} from "@/components/admin/users/tags";
import { Ago, When } from "@/components/admin/users/time";
import { userHref, UserIdentity } from "@/components/admin/users/UserIdentity";
import { buttonVariants } from "@/components/ui/button";
import {
  type AdminUserRow,
  firstSignInText,
  sessionsText,
} from "@/lib/lists/user-facts";

/**
 * A user in the list's cards view (below `lg`, where listkit swaps the table
 * for cards): who, then the facts in two columns, then the details link and
 * the row's controls. Every value wraps or truncates inside its column, so a
 * phone never scrolls sideways.
 */
export const UserCard = ({ user }: { user: AdminUserRow }) => (
  <article className="flex min-w-0 flex-col gap-4 rounded-card border border-ink-600 bg-ink-800 p-4">
    <UserIdentity user={user} />
    <dl className="grid grid-cols-1 gap-x-4 gap-y-3 min-[22rem]:grid-cols-2">
      <Fact term="Sign-in">
        <MethodPills methods={user.methods} />
      </Fact>
      <Fact term="Clients">
        <ClientChips clients={user.clients} />
      </Fact>
      <Fact term="Joined">
        <When iso={user.createdAt} date className="block" />
        <span className="block text-xs text-ink-400">
          {firstSignInText(user)}
        </span>
      </Fact>
      <Fact term="Last seen">
        {user.lastSeenAt ? (
          <Ago iso={user.lastSeenAt} className="block" />
        ) : (
          <span className="block text-ink-500">Never</span>
        )}
        <span className="block text-xs text-ink-400">{sessionsText(user)}</span>
      </Fact>
      <Fact term="Activity" className="min-[22rem]:col-span-2">
        <ActivitySummary activity={user.activity} />
      </Fact>
      <Fact term="Signals" className="min-[22rem]:col-span-2">
        <SignalChips signals={user.signals} />
      </Fact>
    </dl>
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-700 pt-3">
      <Link
        href={userHref(user.id)}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        Details
        <span className="sr-only"> for {user.email}</span>
      </Link>
      <UserRowActions user={user} />
    </div>
  </article>
);
