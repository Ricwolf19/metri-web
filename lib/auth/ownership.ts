import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { account, user } from "@/lib/db/schema";
import { event } from "@/lib/log/logger";

/**
 * What happens to an account once someone proves they own its address.
 *
 * Anyone can sign an address up: the password on an unverified account was
 * chosen by whoever filled the form, who may not own the inbox. Two moments
 * prove that the inbox owner is here, and each settles who holds the password.
 */

/**
 * Before Google or GitHub links to an existing account (implicit linking by
 * email, `requireLocalEmailVerified: false`), drop the password of an account
 * whose address was never verified.
 *
 * Without this the link is an account takeover: a squatter signs the victim's
 * address up with a password of their own and never verifies; the victim later
 * signs in with Google, Better Auth links the account and marks the address
 * verified, and the squatter's password now opens the victim's account. The
 * owner loses nothing they could use (an unverified account can't sign in with
 * a password) and can set one with "Forgot password".
 *
 * The name and photo came from the same unproven form, and a link no longer
 * copies the provider's over them (`updateUserInfoOnLink: false`), so they go
 * too: the name becomes the address's local part, as the app's fallback does,
 * and the photo the initial. The owner can change both in settings.
 *
 * Only an account whose one way in is that password is touched: one already
 * opened with Google or GitHub keeps a password its owner set later.
 *
 * Runs from `databaseHooks.account.create.before`, so before the provider row
 * is written and before Better Auth marks the address verified. If the check
 * or the delete fails it throws: Better Auth then refuses the link ("unable to
 * link account"), which is safer than linking with the squatter's password in
 * place.
 */
export const dropUnprovenPassword = async (linked: {
  providerId: string;
  userId: string;
}): Promise<void> => {
  if (linked.providerId === "credential") return;
  const [owner] = await db
    .select({ email: user.email, emailVerified: user.emailVerified })
    .from(user)
    .where(eq(user.id, linked.userId))
    .limit(1);
  if (!owner || owner.emailVerified) return;
  // An account that already has a provider was opened through it, and any
  // password on it was set from that signed-in session: not a squatter's.
  const providers = await db
    .select({ providerId: account.providerId })
    .from(account)
    .where(eq(account.userId, linked.userId));
  if (providers.some((p) => p.providerId !== "credential")) return;
  const dropped = await db
    .delete(account)
    .where(
      and(
        eq(account.userId, linked.userId),
        eq(account.providerId, "credential"),
      ),
    )
    .returning({ id: account.id });
  if (dropped.length === 0) return;
  await db
    .update(user)
    .set({
      name: owner.email.split("@")[0] ?? owner.email,
      image: null,
      updatedAt: new Date(),
    })
    .where(eq(user.id, linked.userId));
  event.warn("auth.link.dropped-unverified-password", {
    userId: linked.userId,
    providerId: linked.providerId,
  });
};

/**
 * After a password reset, mark the address verified: the reset link went to
 * that inbox, which is the same proof the verification link gives, and the
 * password is now the inbox owner's.
 *
 * Without it, an owner whose address a squatter signed up first is locked out
 * of email sign-in: signing up again sends nothing (the address is taken), and
 * after a reset, sign-in still answers "confirm your email" with no link to
 * confirm it. Never throws: a failure is logged and the reset stands.
 */
export const verifyAfterReset = async (target: {
  id: string;
  emailVerified?: boolean | null;
}): Promise<void> => {
  if (target.emailVerified) return;
  try {
    await db
      .update(user)
      .set({ emailVerified: true, updatedAt: new Date() })
      .where(eq(user.id, target.id));
  } catch (error) {
    event.error("auth.reset.verify-failed", { userId: target.id, error });
  }
};
