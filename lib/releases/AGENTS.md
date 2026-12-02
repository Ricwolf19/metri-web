# App releases and the Download page (`lib/releases`) — agent guide

How a release of the mobile app reaches this site, the Download page and the people who get its
email. Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md). The pipeline itself lives in the app
repo: app `.github/workflows/release-apk.yml`, `.github/workflows/release-finish.yml` and
`scripts/release/`.

## The contract

- **`appDistribution`** in `lib/site.ts` drives the Download page (`development` | `beta` |
  `live`).
- **Every release-please release `metri-v<version>`** carries `metri-<version>.apk`,
  `metri-<version>.apk.sha256` and `release.json` =
  `{ version, tag, runtimeVersion, apk, sha256, sizeBytes }`. Asset names and the tag shape are
  load-bearing: `TAG_RE` and `buildRelease` (`lib/releases/github.ts`) cross-check all of it.
  `release.json` keys are added, never renamed (the app's guide says the same).

## How a release lands

- **The app's release workflow queues the EAS build and doesn't wait for it.** Its scheduled
  `release-finish.yml` (every 15 minutes) attaches the files of the build made from the tag's
  exact commit (`release.json` last, so it never names a missing APK), then calls
  `POST /api/releases/notify`, which can be hours after `published_at`. Dispatching it with a tag
  re-attaches and notifies again: the upsert refreshes the manifest and no email repeats.
- **The webhook** (`app/api/releases/notify`, `notifyRelease` in `lib/releases/notify.ts`) takes
  `Bearer RELEASE_WEBHOOK_SECRET` (the app's `METRI_RELEASE_WEBHOOK_SECRET`) and body `{ tag }`,
  and answers 503 while the secret is unset. Only the tag is trusted: everything stored is re-read
  from GitHub.
- **It upserts `app_release`**, expires the `app-release` cache tag, and emails verified users
  with `user.release_emails` once.
- **The email run.** The audience is frozen to accounts created at or before `published_at`, sent
  in id order. `notify_cursor` (the last accepted user id) is saved after each batch, so a replay
  resumes instead of re-mailing, and the key `release-<tag>-after-<cursor|start>` dedupes a batch
  Resend accepted before the cursor was saved. Batches are paced 600 ms apart (one retry on 429);
  the first failure stops the run. `notified_at` is stamped only when it finished.
- **`/admin/releases`** (Manage → App → Releases) shows where each release stands, read live
  (GitHub with `no-store`, `app_release` uncached) beside what `getLatestRelease()` serves: the
  newest five `metri-v*` releases, which files are attached, whether `release.json` passes
  `buildRelease`'s check, whether it's stored and how far its email got, as one state from
  `releaseState` (`lib/releases/state.ts`, pure and tested).
- **Its "Sync and send" button** is a server action (`requireAdminActor`, then `TAG_RE`) that runs
  the same `notifyRelease`, so verification, idempotency and resume are the webhook's. It is
  disabled, with its reason, until the files are complete.
- **The web has no cron for this**: the app's scheduled finisher or that button finishes a
  release.

## What the site serves

- **`getLatestRelease()`** (`lib/releases/store.ts`, `use cache`, tagged) = the newest row by
  `published_at`, else GitHub's newest stable release with a `release.json`. It feeds
  `GET /api/latest-version` (public, CDN-cached; the app's update check) and the Download page,
  which links the VERSIONED `apkUrl`, never replaced under a download.
- **The tagged release is the ONLY download source** (the rolling `apk-beta` release is gone).
  With no release known, the page links the GitHub releases list.
- **Never `releases/latest/…`**: release-please creates the release as long before the finisher
  attaches its APK as Expo's queue takes (1.25.0's build took about two hours).
- **The Download button and QR point at `/download/apk`** (`app/download/apk/route.ts`), which
  streams the versioned GitHub asset with `Content-Type: application/vnd.android.package-archive`,
  a filename and Range passthrough. GitHub serves `application/octet-stream`, and Android's
  download manager stalls at 100% and never offers to install that type.
- **Never link the GitHub asset URL from a phone-facing control**; keep it as the checksum
  reference only.

## Release email

- **ONE button, to the download page, never the APK**: email apps open links in an embedded
  WebView where a file download silently does nothing.
- **`DownloadButtons`** (`components/marketing/DownloadButtons.tsx`) spots that WebView (`; wv)` in
  the user agent) and offers "Open in Chrome" (an `intent://` link) and copy-link instead of a
  button that can't work.
- **The notes render with `links: false`** (no GitHub link anywhere in the email) and
  **`versionHeading: false`** (the heading already names the version): `lib/releases/markdown.ts`.
- **On by default, one-click opt-out** (unsubscribe tokens: root, Auth & email). The app reads and
  writes the flag as `releaseEmails` on `/api/profile`.
