import "server-only";

import { createHash } from "node:crypto";

import { eq } from "drizzle-orm";
import {
  DEFAULT_LABELS,
  ES_LABELS,
  type StorageProvider,
  type UploaderLabels,
} from "uploaderkit";
import { createS3Provider } from "uploaderkit/adapters/s3";
import {
  createStorage,
  StorageRequestError,
  type StorageService,
} from "uploaderkit/server";
import {
  createNextStorageHandlers,
  type NextStorageOptions,
} from "uploaderkit/server/next";

import { createRateLimitStore } from "@/lib/auth/rate-limit";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import {
  createT,
  isLocale,
  type Locale,
  type TFunction,
} from "@/lib/i18n/config";
import { event } from "@/lib/log/logger";
import { b2Bucket } from "@/lib/storage/b2";
import { canUploadAvatar, sniffImageType } from "@/lib/storage/guards";
import {
  AVATAR_UPLOAD_MAX_BYTES,
  AVATAR_UPLOAD_MAX_LABEL,
  STORAGE_SCOPES,
  UPLOAD_LOCALE_HEADER,
} from "@/lib/storage/scopes";

/**
 * `POST /api/storage/[scope]/[entityId]/upload`: a person's profile photo,
 * through uploaderkit's Next upload handler, the only one mounted. Its
 * remove, view and sign handlers act on whatever key the client names (in
 * 2.0.0), so a photo is removed only server-side, by account id
 * (`lib/storage/avatar.ts`).
 *
 * In order: off (503) without the B2 variables; the session's own id and the
 * avatar scope, or 401; a body over the cap (413); ten uploads an hour per
 * account (429); then the scope's validation again (422), the bytes' size
 * (413) and real type, the put, and `user.image` written here from the URL
 * the storage built, never one from the client.
 */

/** Ten photo uploads an hour per account. Hardcoded, like the auth limits
 * (`RATE_LIMITS` in `lib/auth/server.ts`): edit and redeploy. */
export const AVATAR_UPLOAD_LIMIT = { window: 60 * 60, max: 10 } as const;

const RATE_PATH = "/storage/avatar-upload";

/** The `rate_limit` table is shared with the auth limits, and a store's prune
 * drops every row idle past its `retainSeconds`: a day outlives every auth
 * window (the longest is 6 hours), so this store never cuts one short. */
const uploadCounts = createRateLimitStore({
  shared: [RATE_PATH],
  retainSeconds: 24 * 60 * 60,
});

/** Count one upload against this account's hourly allowance. */
const consumeUpload = async (
  userId: string,
): Promise<{ allowed: boolean; retryAfter: number | null }> =>
  (await uploadCounts.consume?.(
    `${userId}|${RATE_PATH}`,
    AVATAR_UPLOAD_LIMIT,
  )) ?? {
    allowed: true,
    retryAfter: null,
  };

/** Multipart framing around the photo: boundaries, headers, its name. */
const MULTIPART_SLACK = 64 * 1024;

const tooBig = (t: TFunction) =>
  new StorageRequestError(
    t("settings.pictureTooBig", { max: AVATAR_UPLOAD_MAX_LABEL }),
    413,
  );

/**
 * The B2 provider, narrowed for photos. The cap holds on the bytes
 * themselves: the scope's own `maxBytes` is the picked file's, before it is
 * shrunk, and a body sent without a `Content-Length` passes the gate's check.
 * uploaderkit 2.0.0 stores the type the browser reported, so the bytes name it
 * here instead (a public bucket must never serve an upload as HTML). The
 * SHA-256 is kept as object metadata, so the account page can rebuild the
 * very URL the upload returned.
 */
const photoProvider = (
  base: StorageProvider,
  labels: UploaderLabels,
  t: TFunction,
): StorageProvider => ({
  ...base,
  put: async (input) => {
    if (input.body.byteLength > AVATAR_UPLOAD_MAX_BYTES) throw tooBig(t);
    const contentType = sniffImageType(input.body);
    if (!contentType) {
      throw new StorageRequestError(labels.contentDoesNotMatchExtension, 422);
    }
    const checksum = createHash("sha256").update(input.body).digest("hex");
    const put = await base.put({
      ...input,
      contentType,
      metadata: { ...input.metadata, sha256: checksum },
    });
    return { ...put, checksum };
  },
});

const labelsFor = (t: TFunction, locale: Locale): UploaderLabels => ({
  ...(locale === "es" ? ES_LABELS : DEFAULT_LABELS),
  unauthorized: t("settings.pictureUploadSignedOut"),
});

type AvatarService = StorageService<(typeof STORAGE_SCOPES)["scopes"]>;

/** Write the stored photo to the account, and log either way. */
const withProfileWrite = (service: AvatarService): AvatarService => ({
  ...service,
  upload: async (input) => {
    try {
      const stored = await service.upload(input);
      // `entityId` is the session's own id (`canUploadAvatar`), and the URL
      // is the one the storage built for its key.
      await db
        .update(user)
        .set({ image: stored.url, updatedAt: new Date() })
        .where(eq(user.id, input.entityId));
      event.info("storage.avatar.uploaded", {
        userId: input.entityId,
        bytes: stored.size,
      });
      return stored;
    } catch (error) {
      const status = error instanceof StorageRequestError ? error.status : 500;
      (status >= 500 ? event.error : event.warn)("storage.avatar.failed", {
        userId: input.entityId,
        status,
        error,
      });
      throw error;
    }
  },
});

const services = new Map<Locale, AvatarService>();

/** The avatar storage, answering in `locale`; null while uploads are off. */
const avatarStorage = (locale: Locale, t: TFunction): AvatarService | null => {
  const b2 = b2Bucket();
  if (!b2) return null;
  let service = services.get(locale);
  if (!service) {
    const labels = labelsFor(t, locale);
    const base = createS3Provider({
      client: b2.client,
      bucket: b2.bucket,
      publicUrl: b2.publicUrl,
    });
    service = withProfileWrite(
      createStorage({
        scopes: STORAGE_SCOPES,
        provider: photoProvider(base, labels, t),
        labels,
      }),
    );
    services.set(locale, service);
  }
  return service;
};

/** The gate before the body is read: whose upload, how big, how many. */
const authorizeFor =
  (t: TFunction): NonNullable<NextStorageOptions["authorize"]> =>
  async (request, target) => {
    const session = await getSession();
    const userId = session?.user.id;
    if (!userId || !canUploadAvatar(userId, target)) return null;

    const length = Number(request.headers.get("content-length"));
    if (length > AVATAR_UPLOAD_MAX_BYTES + MULTIPART_SLACK) {
      event.warn("storage.avatar.failed", { userId, status: 413, length });
      throw tooBig(t);
    }

    const verdict = await consumeUpload(userId);
    if (!verdict.allowed) {
      event.warn("storage.avatar.failed", { userId, status: 429 });
      throw new StorageRequestError(
        t("settings.pictureUploadRateLimited", {
          minutes: Math.max(1, Math.ceil((verdict.retryAfter ?? 60) / 60)),
        }),
        429,
      );
    }
    return { userId };
  };

type UploadContext = {
  params: Promise<{ scope: string; entityId: string }>;
};

export const handleAvatarUpload = async (
  request: Request,
  context: UploadContext,
): Promise<Response> => {
  const header = request.headers.get(UPLOAD_LOCALE_HEADER);
  const locale: Locale = isLocale(header) ? header : "en";
  const t = createT(locale);
  const storage = avatarStorage(locale, t);
  if (!storage) {
    return Response.json(
      { message: t("settings.pictureUploadsOff") },
      { status: 503 },
    );
  }
  const { upload } = createNextStorageHandlers(storage, {
    authorize: authorizeFor(t),
  });
  return upload(request, context);
};
