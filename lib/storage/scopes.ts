/**
 * Where uploads may land, shared by the settings uploader (which validates
 * and shrinks a photo before it leaves the device) and the upload route (which
 * authorizes and validates it again). Client-safe: no env, no SDK.
 */
import { defineScopes, MB } from "uploaderkit";

/** A person's own profile photo. The only scope there is. */
export const AVATAR_SCOPE = "user-avatar";

/** One stable key per account: each upload overwrites the last, so an account
 * holds one photo and its deletion knows exactly what to remove. */
export const avatarKey = (userId: string): string => `avatars/${userId}/avatar`;

/** What one upload request may carry. Vercel refuses a body over 4.5 MB, so
 * the uploader stops a photo still heavier than this after shrinking. */
export const AVATAR_UPLOAD_MAX_BYTES = 4 * MB;
/** The same cap, as the error that names it prints it. */
export const AVATAR_UPLOAD_MAX_LABEL = `${AVATAR_UPLOAD_MAX_BYTES / MB} MB`;

/** The page's language, sent with each upload so the route answers in it. */
export const UPLOAD_LOCALE_HEADER = "x-metri-locale";

export const STORAGE_SCOPES = defineScopes({
  [AVATAR_SCOPE]: {
    path: (userId) => avatarKey(userId),
    visibility: "public",
    accept: ["png", "jpg", "jpeg", "webp"],
    category: "image",
    // uploaderkit 2.0.0 checks this against the picked file, before it is
    // shrunk, so it is what a phone photo weighs; the upload itself is the
    // 512 px copy, far under `AVATAR_UPLOAD_MAX_BYTES`.
    maxBytes: 10 * MB,
    compress: { maxWidth: 512, maxHeight: 512, quality: 0.85 },
  },
});
