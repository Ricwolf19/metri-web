import "server-only";

import { DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";

import { pictureSourceOf, type UploadedPicture } from "@/lib/account/picture";
import { event } from "@/lib/log/logger";
import { type B2Bucket, b2Bucket } from "@/lib/storage/b2";
import { avatarKey } from "@/lib/storage/scopes";

/**
 * The uploaded profile photo as an object in the bucket: whether one is
 * stored, and removing it. Everything here is keyed by the account id through
 * `avatarKey`, never by a key a request names. With the B2 variables unset
 * there is no bucket, and each call is a quiet no-op.
 */

/** The storage's public URL, which marks a `user.image` as uploaded; null
 * while uploads are off. */
export const avatarPublicBase = (): string | null =>
  b2Bucket()?.publicBase ?? null;

/** How long the account page waits for the bucket before showing the upload
 * as missing. */
const HEAD_TIMEOUT_MS = 1500;

const isNotFound = (error: unknown): boolean => {
  const e = error as {
    name?: string;
    $metadata?: { httpStatusCode?: number };
  } | null;
  return (
    e?.name === "NotFound" ||
    e?.name === "NoSuchKey" ||
    e?.$metadata?.httpStatusCode === 404
  );
};

/** The `?v=` an upload's URL carries, so a new photo at the same key is a
 * new URL to every cache: the SHA-256 the upload route stores with the object
 * (the same value uploaderkit puts in the URL), else its ETag. */
const versionOf = (head: {
  Metadata?: Record<string, string>;
  ETag?: string;
  LastModified?: Date;
}): string =>
  head.Metadata?.sha256?.slice(0, 16) ||
  head.ETag?.replace(/[^0-9a-z]/gi, "").slice(0, 16) ||
  String(head.LastModified?.getTime() ?? 0);

/** The public URL of this account's stored photo, or null when the bucket
 * holds none (or can't say in time: logged, and read as none). */
export const findStoredAvatar = async (
  userId: string,
): Promise<string | null> => {
  const b2 = b2Bucket();
  if (!b2) return null;
  const key = avatarKey(userId);
  try {
    const head = await b2.client.send(
      new HeadObjectCommand({ Bucket: b2.bucket, Key: key }),
      { abortSignal: AbortSignal.timeout(HEAD_TIMEOUT_MS) },
    );
    return `${b2.publicUrl(key)}?v=${versionOf(head)}`;
  } catch (error) {
    if (!isNotFound(error)) {
      event.warn("storage.avatar.lookup-failed", { userId, error });
    }
    return null;
  }
};

/** The upload option for the settings form: off without a bucket; the
 * stored image itself when it is the upload (no request needed); else
 * whatever the bucket holds, so a photo kept while another source was picked
 * is one click away. */
export const uploadedPicture = async (
  userId: string,
  image: string | null,
): Promise<UploadedPicture> => {
  const base = avatarPublicBase();
  if (!base) return null;
  if (image && pictureSourceOf(image, base) === "upload") return { url: image };
  return { url: await findStoredAvatar(userId) };
};

/** How long a delete may take before it counts as failed: the SDK sets no
 * timeout of its own, and a bucket that hangs must never hold up the account
 * deletion waiting on it. */
const DELETE_TIMEOUT_MS = 5000;

const deleteAvatarObject = (b2: B2Bucket, userId: string) =>
  b2.client.send(
    new DeleteObjectCommand({ Bucket: b2.bucket, Key: avatarKey(userId) }),
    { abortSignal: AbortSignal.timeout(DELETE_TIMEOUT_MS) },
  );

/**
 * Remove this account's photo from the bucket. Never throws: true once B2
 * confirms (deleting a key that holds nothing succeeds too), false when it
 * failed or timed out (logged as `storage.avatar.remove-failed`) or uploads
 * are off. B2
 * hides the object at once; the bucket's "keep only the last version"
 * lifecycle rule deletes it for good a day later.
 */
export const removeAvatar = async (userId: string): Promise<boolean> => {
  const b2 = b2Bucket();
  if (!b2) return false;
  try {
    await deleteAvatarObject(b2, userId);
    event.info("storage.avatar.removed", { userId });
    return true;
  } catch (error) {
    event.error("storage.avatar.remove-failed", { userId, error });
    return false;
  }
};

/** How many deletes run at once when many accounts go together. */
const REMOVE_CONCURRENCY = 8;

/**
 * Remove the photos of many deleted accounts (the purges), a few at a time.
 * Best-effort like `removeAvatar` and never throws; one log line for the lot
 * (`storage.avatar.bulk-removed`, an error naming the first failure when any
 * failed), since most purged accounts never uploaded a photo.
 */
export const removeAvatars = async (
  userIds: readonly string[],
): Promise<{ failed: number }> => {
  const b2 = b2Bucket();
  if (!b2 || userIds.length === 0) return { failed: 0 };
  const failedIds: string[] = [];
  let firstError: unknown = null;
  let next = 0;
  const worker = async () => {
    while (next < userIds.length) {
      const userId = userIds[next++];
      try {
        await deleteAvatarObject(b2, userId);
      } catch (error) {
        failedIds.push(userId);
        firstError ??= error;
      }
    }
  };
  await Promise.all(
    Array.from(
      { length: Math.min(REMOVE_CONCURRENCY, userIds.length) },
      worker,
    ),
  );
  if (failedIds.length) {
    event.error("storage.avatar.bulk-removed", {
      count: userIds.length,
      failed: failedIds.length,
      failedIds: failedIds.slice(0, 20),
      error: firstError,
    });
  } else {
    event.info("storage.avatar.bulk-removed", { count: userIds.length });
  }
  return { failed: failedIds.length };
};
