import { connection } from "next/server";

import { getLatestRelease } from "@/lib/releases/store";
import { mobileAppReleases } from "@/lib/site";

/**
 * GET /download/apk — the Android package: a redirect to the newest
 * release's APK on GitHub, so the bytes never pass through Vercel.
 *
 * It used to stream the file itself, when GitHub served assets as
 * `application/octet-stream` and Android's download manager would not
 * install that. Every download was then the whole APK in Fast Origin
 * Transfer, which paused the Vercel account on 2026-12-14. GitHub now serves
 * each asset with the type it was uploaded with
 * (`application/vnd.android.package-archive` for every Metri APK), its
 * filename and byte ranges (checked 2026-12-14).
 *
 * Phone-facing controls still link here, never to GitHub: when the newest
 * release is an OTA update, `apkUrl` is the APK it rides on (an earlier
 * release's), which takes the update on first launch. With no release known
 * we fall back to the releases list.
 */
const serve = async () => {
  await connection();
  const release = await getLatestRelease();
  return Response.redirect(release?.apkUrl ?? mobileAppReleases, 302);
};

export const GET = serve;
export const HEAD = serve;
