# App releases and the Download page (`lib/releases`)

How a release of the mobile app reaches this site and the people who get its email. The pipeline is
the app's (app `.github/workflows/release.yml`, app `scripts/release/`). Repo-wide rules:
[root](../../AGENTS.md).

## The contract

- **A release `metri-v<version>` is an APK or an OTA**, decided by the app's CI from the runtime
  fingerprint, never by a person. An OTA carries only `release.json`, whose `apkTag` names the
  earlier release holding its APK.
- **`release.json`'s keys are added, never renamed**; `contract.ts` parses it and fills the defaults
  of releases older than a key.
- **The webhook trusts only the tag** (`POST /api/releases/notify`): everything stored is re-read
  from GitHub.
- **`GET /api/latest-version` is the app's update check**: every `AppRelease` key stays.
- **`appDistribution`** (`lib/site.ts`) sets what the Download page says: `development`, `beta` or
  `live`.

## Serving the APK

- **The tagged GitHub release is the only source**, reached through `/download/apk`, which picks the
  right APK (an OTA latest names an older tag's). A phone-facing control never links the GitHub
  asset.
- **Never stream the APK through the site**: it did once, spent Vercel's transfer allowance, and the
  account was paused on 2026-12-14. Crawlers are kept off the route in `app/robots.ts`.
- **Never `releases/latest/…`**: the release exists well before its APK is attached.
- **The asset's type must be `application/vnd.android.package-archive`**: as `octet-stream`, Android
  stalls at 100% and never offers to install. Check it when app `scripts/release/attach.sh` changes.

## The email

- **Once per release, only for the newest one whose version went up** (`emailHold`, `guard.ts`). The
  webhook and the admin's "Resume email" share `notifyRelease`, so verification, the guard and resume
  are the same.
- **The audience is frozen at `published_at` and the cursor saved per batch**, so any rerun resumes
  and nobody is mailed twice. There is no cron: a rerun is app `release-finish.yml` or the admin.
- **It links the download page, never the APK**: email apps open links in a WebView where a download
  silently does nothing (`DownloadButtons` offers a way out).
- **Highlights, never the changelog** (`highlights.ts`).
- **Colours that hold in Gmail**: `bgcolor` and `background-color` on every table and cell, inline
  styles, and a PNG logo baked onto `emailTheme.card` (`bun run gen:favicons` makes it: change both
  together).
- Unsubscribe and sender: [account email](../auth/AGENTS.md#email-to-accounts).
