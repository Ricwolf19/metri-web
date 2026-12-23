"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { auth } from "@/lib/auth/server";
import {
  choosePicture,
  pictureAfterUnlink,
  pictureOptions,
  type PictureSource,
  pictureSourceOf,
} from "@/lib/account/picture";
import {
  normalizeProfileFields,
  profileRangeError,
} from "@/lib/account/profile-input";
import { SOCIAL_PROVIDERS, type SocialProvider } from "@/lib/account/providers";
import { readPictureSources } from "@/lib/account/settings";
import { checkDisplayName, DISPLAY_NAME_MAX } from "@/lib/auth/display-name";
import { PASSWORD_LENGTH } from "@/lib/auth/password";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { user, userProfile } from "@/lib/db/schema";
import {
  ExternalServiceError,
  UnauthorizedError,
  ValidationError,
} from "@/lib/errors";
import { event } from "@/lib/log/logger";
import { type Result, safeAsync } from "@/lib/result";
import {
  avatarPublicBase,
  removeAvatar,
  uploadedPicture,
} from "@/lib/storage/avatar";

const requireSessionUser = async () => {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  return session.user;
};

const revalidateAccount = () => {
  // Bust the Router Cache for the whole account area (settings + activity +
  // header user menu) so freshly-saved data never renders stale.
  revalidatePath("/account", "layout");
  revalidatePath("/es/cuenta", "layout");
};

export type ProfileInput = {
  name: string;
  displayName?: string | null;
  bio?: string | null;
  unitsPreference: string;
  sex?: string | null;
  age?: number | string | null;
  activityLevel?: string | null;
  bodyWeightKg?: number | string | null;
  bodyHeightCm?: number | string | null;
  bodyFatPct?: number | string | null;
  bmrFormula?: string | null;
  clockFormat?: string | null;
  locale?: string | null;
};

/**
 * Save the profile: UPSERT the `user_profile` row (no row is auto-created) and
 * update the Better Auth display `name`. Units default to `kg` when unknown.
 * `latestBmr`/`latestTdee` are left alone — only the app's calculators write
 * those, from a computed result.
 */
export const saveProfile = async (
  input: ProfileInput,
): Promise<Result<{ saved: true }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();

    const name = input.name.trim();
    if (name.length < 1 || name.length > DISPLAY_NAME_MAX) {
      throw new ValidationError({ name: "required" });
    }
    // The sign-up rules (no links, addresses, markup), checked only on a new
    // name so a stored one never blocks saving the rest of the profile.
    if (
      name !== sessionUser.name &&
      !checkDisplayName(name, sessionUser.email).ok
    ) {
      throw new ValidationError({ name: "invalid" });
    }
    // The form surfaces an out-of-range number instead of dropping it.
    const outOfRange = profileRangeError(input);
    if (outOfRange) throw new ValidationError({ [outOfRange]: "range" });

    const bio = typeof input.bio === "string" ? input.bio.trim() : "";
    const now = new Date();
    const values = {
      ...normalizeProfileFields(input),
      bio: bio.length > 0 && bio.length <= 280 ? bio : null,
      updatedAt: now,
    };

    await db.batch([
      db
        .insert(userProfile)
        .values({ id: sessionUser.id, ...values })
        .onConflictDoUpdate({ target: userProfile.id, set: values }),
      db
        .update(user)
        .set({ name, updatedAt: now })
        .where(eq(user.id, sessionUser.id)),
    ]);

    revalidateAccount();
    return { saved: true as const };
  });

/**
 * Release-email opt-in/out from the account page. The same flag the app's
 * profile switch writes through `/api/profile` and the email's unsubscribe
 * link clears — so turning it back on here re-subscribes.
 */
export const setReleaseEmails = async (
  enabled: boolean,
): Promise<Result<{ releaseEmails: boolean }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    await db
      .update(user)
      .set({ releaseEmails: enabled, updatedAt: new Date() })
      .where(eq(user.id, sessionUser.id));
    event.info(enabled ? "release.resubscribed" : "release.unsubscribed", {
      userId: sessionUser.id,
      via: "account",
    });
    revalidateAccount();
    return { releaseEmails: enabled };
  });

/** The monthly email's opt-in: the Notifications switch, the one-time prompt.
 * The same flag the email's unsubscribe link clears. */
export const setMonthlyReportEmails = async (
  enabled: boolean,
): Promise<Result<{ monthlyReportEmails: boolean }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    await db
      .update(user)
      .set({ monthlyReportEmails: enabled, updatedAt: new Date() })
      .where(eq(user.id, sessionUser.id));
    event.info("monthly.preference-changed", {
      userId: sessionUser.id,
      enabled,
    });
    revalidateAccount();
    return { monthlyReportEmails: enabled };
  });

/** Metri's news (`lib/messages`), opt-in: the Notifications switch and the
 * one-time prompt. The same flag the email's unsubscribe link clears. */
export const setNewsEmails = async (
  enabled: boolean,
): Promise<Result<{ newsEmails: boolean }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    await db
      .update(user)
      .set({ newsEmails: enabled, updatedAt: new Date() })
      .where(eq(user.id, sessionUser.id));
    event.info("news.preference-changed", { userId: sessionUser.id, enabled });
    revalidateAccount();
    return { newsEmails: enabled };
  });

/**
 * Set a password for an OAuth-only account via `auth.api.setPassword`
 * (verified to exist in better-auth 1.6.18 — `dist/api/routes/update-user.mjs`,
 * a `serverOnly` endpoint). If the installed version ever lacks it, we fall back
 * to the reset-password email flow and signal the caller to tell the user.
 */
export const setAccountPassword = async (
  newPassword: string,
): Promise<Result<{ method: "set" | "email" }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    if (newPassword.length < PASSWORD_LENGTH.min) {
      throw new ValidationError({ newPassword: "short" });
    }
    if (newPassword.length > PASSWORD_LENGTH.max) {
      throw new ValidationError({ newPassword: "long" });
    }

    const reqHeaders = await headers();
    const setPassword = (
      auth.api as { setPassword?: (args: unknown) => Promise<unknown> }
    ).setPassword;

    if (typeof setPassword === "function") {
      await setPassword({ body: { newPassword }, headers: reqHeaders });
      revalidateAccount();
      return { method: "set" as const };
    }

    await auth.api.requestPasswordReset({
      body: { email: sessionUser.email, redirectTo: "/reset-password" },
      headers: reqHeaders,
    });
    return { method: "email" as const };
  });

/**
 * Profile picture: the photo they uploaded, a linked Google or GitHub
 * account's photo, or none (the initial). The client names only the source;
 * the URL is resolved again here from the person's own linked accounts and
 * the bucket's object for their id, so no URL from the client is ever stored.
 * Written straight to `user.image`, as `saveProfile` writes `name`. Picking
 * another source keeps the uploaded photo in the bucket, so going back to it
 * is one click; only `removeUploadedPicture` deletes it.
 */
export const setProfilePicture = async (
  source: PictureSource,
): Promise<Result<{ source: PictureSource }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    const { image, accounts } = await readPictureSources(sessionUser.id);
    // Only the upload asks the bucket.
    const uploaded =
      source === "upload" ? await uploadedPicture(sessionUser.id, image) : null;
    const choice = choosePicture(
      source,
      pictureOptions(accounts, image, uploaded),
    );
    if (!choice.ok) throw new ValidationError({ source: choice.reason });

    await db
      .update(user)
      .set({ image: choice.url, updatedAt: new Date() })
      .where(eq(user.id, sessionUser.id));
    event.info("account.picture-changed", {
      userId: sessionUser.id,
      source: choice.source,
    });
    revalidateAccount();
    return { source: choice.source };
  });

/**
 * Delete the uploaded photo from the bucket, by the session's own id (never a
 * key from the client), then fall back to the initial if it was the picture
 * in use; a linked provider's photo in use stays. The object goes first, so a
 * failure leaves everything as it was and the person can try again.
 */
export const removeUploadedPicture = async (): Promise<
  Result<{ pictureCleared: boolean }>
> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    if (!(await removeAvatar(sessionUser.id))) {
      throw new ExternalServiceError();
    }
    const { image } = await readPictureSources(sessionUser.id);
    const pictureCleared =
      pictureSourceOf(image, avatarPublicBase()) === "upload";
    if (pictureCleared) {
      await db
        .update(user)
        .set({ image: null, updatedAt: new Date() })
        .where(eq(user.id, sessionUser.id));
    }
    event.info("account.picture-upload-removed", {
      userId: sessionUser.id,
      pictureCleared,
    });
    revalidateAccount();
    return { pictureCleared };
  });

/**
 * Disconnect a linked Google or GitHub account (Better Auth's unlink, which
 * keeps its last-sign-in-method guard), then drop its photo: a picture from a
 * provider no longer linked goes back to the initial, never to another
 * provider's photo the person didn't pick (`pictureAfterUnlink`).
 */
export const disconnectProvider = async (
  providerId: SocialProvider,
): Promise<Result<{ pictureCleared: boolean }>> =>
  safeAsync(async () => {
    const sessionUser = await requireSessionUser();
    if (!(SOCIAL_PROVIDERS as readonly unknown[]).includes(providerId)) {
      throw new ValidationError({ providerId: "invalid" });
    }

    await auth.api.unlinkAccount({
      body: { providerId },
      headers: await headers(),
    });

    const { image, accounts } = await readPictureSources(sessionUser.id);
    const next = pictureAfterUnlink(
      image,
      accounts.map((a) => a.providerId),
    );
    const pictureCleared = next !== image;
    if (pictureCleared) {
      await db
        .update(user)
        .set({ image: next, updatedAt: new Date() })
        .where(eq(user.id, sessionUser.id));
      event.info("account.picture-cleared", {
        userId: sessionUser.id,
        providerId,
      });
    }
    revalidateAccount();
    return { pictureCleared };
  });
