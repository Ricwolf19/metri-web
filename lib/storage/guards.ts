/**
 * The upload route's two judgements, pure so they are tested on their own:
 * whose upload this is, and what its bytes really are.
 */
import { AVATAR_SCOPE } from "@/lib/storage/scopes";

/** May this session upload to this scope and entity? Only its own avatar. */
export const canUploadAvatar = (
  sessionUserId: string | null | undefined,
  { scope, entityId }: { scope: string; entityId: string },
): boolean =>
  Boolean(sessionUserId) &&
  scope === AVATAR_SCOPE &&
  entityId === sessionUserId;

/** The type the bytes say they are, whatever the client claimed: a PNG, a
 * JPEG or a WebP, else null. */
export const sniffImageType = (bytes: Uint8Array): string | null => {
  const at = (offset: number, signature: number[]) =>
    signature.every((byte, i) => bytes[offset + i] === byte);
  if (at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }
  if (at(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  // RIFF, a size, then WEBP: a RIFF alone is also a WAV or an AVI.
  if (at(0, [0x52, 0x49, 0x46, 0x46]) && at(8, [0x57, 0x45, 0x42, 0x50])) {
    return "image/webp";
  }
  return null;
};
