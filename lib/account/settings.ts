import "server-only";

import { eq } from "drizzle-orm";

import {
  currentPictureSource,
  type LinkedAccount,
  type PictureOption,
  type PictureSource,
  pictureOptions,
} from "@/lib/account/picture";
import { db } from "@/lib/db";
import { account, user, userProfile } from "@/lib/db/schema";
import { avatarPublicBase, uploadedPicture } from "@/lib/storage/avatar";

/** The profile fields the web edits. Mirrors what the mobile app writes
 * through `PUT /api/profile`, so both sides see the same account. */
export type AccountProfile = {
  displayName: string | null;
  bio: string | null;
  unitsPreference: string;
  bodyWeightKg: number | null;
  bodyHeightCm: number | null;
  bodyFatPct: number | null;
  age: number | null;
  sex: string | null;
  activityLevel: string | null;
  bmrFormula: string | null;
  clockFormat: string | null;
  locale: string | null;
  latestBmr: number | null;
  latestTdee: number | null;
};

export type AccountNotificationPrefs = {
  releaseEmails: boolean;
  /** Null until the account has answered the opt-in. */
  monthlyReportEmails: boolean | null;
  /** Null until the account has answered the opt-in. */
  newsEmails: boolean | null;
};

/** Connected providers for a user, by `providerId` (e.g. `credential`,
 * `google`, `github`). Drives password-presence detection and the linked-
 * accounts UI. Returns `[]` when the DB is unreachable. */
export const getUserProviderIds = async (userId: string): Promise<string[]> => {
  try {
    const rows = await db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, userId));
    return rows.map((r) => r.providerId);
  } catch {
    return [];
  }
};

/** Read the extended profile row (may not exist — no row is auto-created). */
export const getUserProfile = async (
  userId: string,
): Promise<AccountProfile | null> => {
  try {
    const [row] = await db
      .select({
        displayName: userProfile.displayName,
        bio: userProfile.bio,
        unitsPreference: userProfile.unitsPreference,
        bodyWeightKg: userProfile.bodyWeightKg,
        bodyHeightCm: userProfile.bodyHeightCm,
        bodyFatPct: userProfile.bodyFatPct,
        age: userProfile.age,
        sex: userProfile.sex,
        activityLevel: userProfile.activityLevel,
        bmrFormula: userProfile.bmrFormula,
        clockFormat: userProfile.clockFormat,
        locale: userProfile.locale,
        latestBmr: userProfile.latestBmr,
        latestTdee: userProfile.latestTdee,
      })
      .from(userProfile)
      .where(eq(userProfile.id, userId))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
};

/** Account-level notification flags (push and reminder preferences live on the
 * device and never reach the server). */
export const getUserNotificationPrefs = async (
  userId: string,
): Promise<AccountNotificationPrefs> => {
  try {
    const [row] = await db
      .select({
        releaseEmails: user.releaseEmails,
        monthlyReportEmails: user.monthlyReportEmails,
        newsEmails: user.newsEmails,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);
    return {
      releaseEmails: row?.releaseEmails ?? true,
      monthlyReportEmails: row?.monthlyReportEmails ?? null,
      newsEmails: row?.newsEmails ?? null,
    };
  } catch {
    // `false`, not null: a failed read must not re-ask someone who answered.
    return {
      releaseEmails: true,
      monthlyReportEmails: false,
      newsEmails: false,
    };
  }
};

/** The stored photo, the pictures on offer and which one is in use. */
export type AccountPicture = {
  /** `user.image` read from the database, past the session's cookie cache,
   * so a photo saved a moment ago shows at once. */
  image: string | null;
  current: PictureSource | null;
  options: PictureOption[];
};

/** `user.image` and the linked accounts a picture is resolved from. Throws on
 * a database failure: the save and unlink actions must not guess. The id
 * token never leaves the server; only the URLs resolved from it do. */
export const readPictureSources = async (
  userId: string,
): Promise<{ image: string | null; accounts: LinkedAccount[] }> => {
  const [rows, accounts] = await Promise.all([
    db
      .select({ image: user.image })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1),
    db
      .select({
        providerId: account.providerId,
        accountId: account.accountId,
        idToken: account.idToken,
      })
      .from(account)
      .where(eq(account.userId, userId)),
  ]);
  return { image: rows[0]?.image ?? null, accounts };
};

/** The profile-picture state for the account page: with uploads on, the
 * upload option too (asking the bucket for a photo kept while another source
 * is in use). When the database is unreachable it falls back to the session's
 * image with only "none" on offer, like the other reads here. */
export const getAccountPicture = async (
  userId: string,
  sessionImage: string | null,
): Promise<AccountPicture> => {
  try {
    const { image, accounts } = await readPictureSources(userId);
    const options = pictureOptions(
      accounts,
      image,
      await uploadedPicture(userId, image),
    );
    return {
      image,
      current: currentPictureSource(image, options, avatarPublicBase()),
      options,
    };
  } catch {
    return {
      image: sessionImage,
      current: null,
      options: pictureOptions([], null),
    };
  }
};
