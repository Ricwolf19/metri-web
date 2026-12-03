import { handleAvatarUpload } from "@/lib/storage/upload";

/**
 * POST /api/storage/[scope]/[entityId]/upload — a profile photo upload, the
 * path uploaderkit's XHR transport posts to. Upload only: removing a photo is
 * a settings action keyed by the session's own id, never a route that takes a
 * key. It runs on Node, the default (Cache Components forbids naming a
 * `runtime`), which uploaderkit's server and the S3 SDK need. The whole
 * contract is in `lib/storage/upload.ts`.
 */

export const POST = handleAvatarUpload;
