/**
 * Profile pictures: a photo the person uploaded, a linked sign-in account's
 * photo, or none. `user.image` stays a plain URL whatever the source. Pure and
 * client-safe (the settings form imports its types); the server resolves the
 * URLs from the `account` rows and the storage bucket and never takes one from
 * the client.
 */
import { SOCIAL_PROVIDERS, type SocialProvider } from "@/lib/account/providers";

const PICTURE_SOURCES = ["upload", ...SOCIAL_PROVIDERS, "none"] as const;
export type PictureSource = (typeof PICTURE_SOURCES)[number];

/** One choice in the settings form: the uploaded photo, a linked provider's
 * photo, or none (the initial, `url: null`). The upload's `url` is null while
 * nothing is uploaded, and it can't be picked then. */
export type PictureOption = { source: PictureSource; url: string | null };

/** The uploaded photo as the server found it: null when uploads are off, `url`
 * null when the bucket holds none for this account. */
export type UploadedPicture = { url: string | null } | null;

/** The `account` columns a picture is resolved from. */
export type LinkedAccount = {
  providerId: string;
  accountId: string;
  idToken: string | null;
};

const GITHUB_HOST = "avatars.githubusercontent.com";
const GOOGLE_DOMAIN = "googleusercontent.com";

const isGoogleHost = (host: string): boolean =>
  host === GOOGLE_DOMAIN || host.endsWith(`.${GOOGLE_DOMAIN}`);

const httpsUrl = (value: unknown): URL | null => {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
};

const isPictureSource = (value: unknown): value is PictureSource =>
  (PICTURE_SOURCES as readonly unknown[]).includes(value);

/** Whether `url` is served from under `base`, the storage's public URL: same
 * origin, and a path inside the base's own. */
const isUnderBase = (url: URL, base: string): boolean => {
  const root = httpsUrl(base);
  if (!root) return false;
  const prefix = root.pathname.endsWith("/")
    ? root.pathname
    : `${root.pathname}/`;
  return url.origin === root.origin && url.pathname.startsWith(prefix);
};

/** Where a stored `user.image` comes from, by its host: none for no photo,
 * upload for a URL under `uploadBase` (the storage's public URL, null while
 * uploads are off), null for a URL that is no known source's. */
export const pictureSourceOf = (
  image: string | null | undefined,
  uploadBase: string | null = null,
): PictureSource | null => {
  if (!image) return "none";
  const url = httpsUrl(image);
  if (!url) return null;
  if (uploadBase && isUnderBase(url, uploadBase)) return "upload";
  if (url.hostname === GITHUB_HOST) return "github";
  if (isGoogleHost(url.hostname)) return "google";
  return null;
};

/** A GitHub account's avatar. Better Auth stores the numeric GitHub user id as
 * `accountId`, and this is the `avatar_url` GitHub's API returns for it. */
export const githubAvatarUrl = (accountId: string): string | null =>
  /^\d+$/.test(accountId) ? `https://${GITHUB_HOST}/u/${accountId}?v=4` : null;

const decodeBase64Url = (part: string): string => {
  const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const bytes = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

/** The `picture` claim of the Google id_token Better Auth stored at the last
 * sign-in or link, read without a network call. The token is not verified
 * here: it came from Google over the server's own code exchange, and only a
 * Google photo URL is taken from it. */
export const googlePictureFromIdToken = (
  idToken: string | null | undefined,
): string | null => {
  const payload = idToken?.split(".")[1];
  if (!payload) return null;
  try {
    const claims: unknown = JSON.parse(decodeBase64Url(payload));
    const picture =
      claims && typeof claims === "object"
        ? (claims as { picture?: unknown }).picture
        : null;
    const url = httpsUrl(picture);
    return url && isGoogleHost(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
};

/** A linked provider's photo, else the stored image when it already is that
 * provider's (an account linked before its token was kept). */
const providerPicture = (
  provider: SocialProvider,
  linked: LinkedAccount,
  currentImage: string | null,
): string | null =>
  (provider === "github"
    ? githubAvatarUrl(linked.accountId)
    : googlePictureFromIdToken(linked.idToken)) ??
  (pictureSourceOf(currentImage) === provider ? currentImage : null);

/** The pictures a person can pick: the uploaded photo while uploads are on
 * (offered even before one exists, so the form can say how to get one), each
 * linked provider that has one, then none. A provider that isn't linked is
 * never offered. */
export const pictureOptions = (
  accounts: readonly LinkedAccount[],
  currentImage: string | null,
  uploaded: UploadedPicture = null,
): PictureOption[] => [
  ...(uploaded ? [{ source: "upload" as const, url: uploaded.url }] : []),
  ...SOCIAL_PROVIDERS.flatMap((provider) => {
    const url =
      accounts
        .filter((a) => a.providerId === provider)
        .map((a) => providerPicture(provider, a, currentImage))
        .find((u) => u !== null) ?? null;
    return url ? [{ source: provider, url }] : [];
  }),
  { source: "none", url: null },
];

/** The option the stored image matches, by host; null when it matches none
 * on offer (a provider since unlinked, or a URL from elsewhere). */
export const currentPictureSource = (
  image: string | null,
  options: readonly PictureOption[],
  uploadBase: string | null = null,
): PictureSource | null => {
  const source = pictureSourceOf(image, uploadBase);
  return source && options.some((o) => o.source === source) ? source : null;
};

export type PictureChoice =
  | { ok: true; source: PictureSource; url: string | null }
  | { ok: false; reason: "invalid" | "unlinked" | "missing" };

/** What the client asked for, checked against the server's own options: an
 * unknown value (a URL included) is invalid, a provider not linked is
 * refused, the upload is missing until one is stored, and the URL written is
 * always the server's. */
export const choosePicture = (
  requested: unknown,
  options: readonly PictureOption[],
): PictureChoice => {
  if (!isPictureSource(requested)) return { ok: false, reason: "invalid" };
  const option = options.find((o) => o.source === requested);
  if (!option) return { ok: false, reason: "unlinked" };
  if (option.source === "upload" && !option.url) {
    return { ok: false, reason: "missing" };
  }
  return { ok: true, source: option.source, url: option.url };
};

/** `user.image` once a provider is unlinked: a photo from a provider no
 * longer linked is cleared to the initial, never swapped for another
 * provider's photo the person didn't pick; anything else stays. */
export const pictureAfterUnlink = (
  image: string | null,
  linkedProviderIds: readonly string[],
): string | null => {
  const source = pictureSourceOf(image);
  if (source !== "google" && source !== "github") return image;
  return linkedProviderIds.includes(source) ? image : null;
};
