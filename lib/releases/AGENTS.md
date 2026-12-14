# App releases and the Download page (`lib/releases`) — agent guide

How a release of the mobile app reaches this site, the Download page and the people who get its
email. Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md). The pipeline itself lives in the app
repo: app `.github/workflows/release.yml`, `.github/workflows/release-finish.yml` and
`scripts/release/`.

## The contract

- **`appDistribution`** in `lib/site.ts` drives the Download page (`development` | `beta` |
  `live`).
- **Every release-please release `metri-v<version>` is an APK or an OTA release**, decided by the
  app's CI, never a person: the Android runtime fingerprint at the tag against the `runtimeVersion`
  of the newest earlier APK release. Different: an **APK release**, with `metri-<version>.apk`,
  `metri-<version>.apk.sha256` and `release.json`. Same: an **OTA release** (`eas update` on the
  `beta` channel), with `release.json` ONLY.
- **`release.json` = `{ version, tag, runtimeVersion, apk, sha256, sizeBytes, kind, apkTag }`**.
  Keys are added, never renamed (the app's guide says the same). `kind` is `"apk"` | `"ota"`;
  `apkTag` is the release whose assets hold `apk`. Both absent = an APK release of its own APK
  (every release before them): `parseManifest` (`contract.ts`, pure) fills them in.
- **What is checked** (`parseManifest`, then `github.ts`): the tag shape (`TAG_RE`), `tag` and
  `version` against the release, `apk` named `metri-<version of apkTag>.apk`. An APK release's
  `apkTag` is its own tag and the APK is attached to it. An OTA release's `apkTag` passes `TAG_RE`,
  is an EARLIER version, and is a stable APK release that carries that APK and whose own
  `release.json` names the same file, runtime, `sha256` and `sizeBytes`. The download URL is
  always built from `apkTag`, never taken from the API. Anything else is `invalid` (422).
- **Versions compare by semver** (`compareVersions`): a pre-release sorts before its release.

## How a release lands

- **One app run per release** (`release.yml`): fingerprint, then an APK (the EAS build, waited
  on) or an OTA update (`eas update`), attach the files (`release.json` last, so it never names a
  missing APK), then `POST /api/releases/notify`. OTA updates are published by releases only.
- **`release-finish.yml` is manual**: dispatched with a tag, it re-attaches that release's files
  and notifies again. There is no scheduled finisher; the upsert refreshes the row, and the guard
  and the cursor keep anyone from being emailed twice.
- **The webhook** (`app/api/releases/notify`, `notifyRelease` in `lib/releases/notify.ts`) takes
  `Bearer RELEASE_WEBHOOK_SECRET` (the app's `METRI_RELEASE_WEBHOOK_SECRET`) and body `{ tag }`,
  and answers 503 while the secret is unset. Only the tag is trusted: everything stored is re-read
  from GitHub. 200 is `{ stored, emailed, email, held? }`, `email` being what the run did.
- **It always upserts `app_release`** (with `kind` and `apk_tag`; null = its own tag) and expires
  the `app-release` cache tag, then emails only when the guard allows.
- **The email guard** (`emailHold` in `guard.ts`, pure and tested; the webhook and the admin
  action share it through `notifyRelease`): email only while the tag is GitHub's newest `metri-v*`
  release that is not a draft or pre-release (`newestStableTag`: by publish date, the higher
  version on a tie) AND its version is above every release already emailed (`notified_at` or a
  `notify_cursor` set; its own partial run doesn't count, so a resume goes on). So a re-sync never
  re-emails, an older release attached late never emails, and a version that did not go up never
  emails. A held run stores the release and sends nothing; when GitHub's list didn't answer the
  hold is `github_unavailable` and the webhook answers 502, so the caller's retry decides again.
- **The email run.** The audience (`releaseAudience` in `audience.ts`) is frozen to verified,
  opted-in accounts created at or before `published_at`, sent in id order. `notify_cursor` (the
  last accepted user id) is saved after each batch, so a replay resumes instead of re-mailing, and
  the key `release-<tag>-after-<cursor|start>` dedupes a batch Resend accepted before the cursor
  was saved. Batches are paced 600 ms apart (one retry on 429); the first failure stops the run.
  `notified_at` is stamped only when it finished.
- **The web has no cron for this**: the app's run, a dispatched `release-finish.yml` or the admin's
  "Resume email" finishes a release.

## `/admin/releases`

- **A read-only status board** (Manage → App → Releases) of the newest five `metri-v*` releases,
  read live (GitHub with `no-store`, `app_release` uncached) beside what `getLatestRelease()`
  serves. Per release: the version, APK or OTA, the runtime (short), the files present (an OTA
  release's one file and the release its APK comes from), whether it's stored and whether it's
  what `/api/latest-version` serves, and the email: not sent (with the guard's reason), sent N of
  M (`countEmailProgress`, over the same audience), or done at a time. Links: the GitHub release,
  the app's `release.yml` runs (rebuild or republish) and `release-finish.yml` runs (re-attach).
- **One plain state per release** from `releaseState` (`state.ts`, pure and tested), the guard's
  verdict computed with the same `emailHold`.
- **One action, "Resume email"**, for when the webhook call failed or the send stopped midway: a
  server action (`requireAdminActor`, then `TAG_RE`) that runs the same `notifyRelease`, so
  verification, the guard, idempotency and resume are the webhook's. Hidden once the email is done
  and disabled, with its reason, where the run would be refused or held (`resumeBlocker`).
- **`GITHUB_TOKEN`** (optional, server-only, any token that reads public repos) authenticates the
  API calls (`api.github.com` only, never an asset download), lifting GitHub's 60 calls an hour per
  IP that the board's live reads share without it.

## What the site serves

- **`getLatestRelease()`** (`lib/releases/store.ts`, `use cache`, tagged) = the newest row by
  `published_at`, else GitHub's newest stable release with a `release.json`. It feeds
  `GET /api/latest-version` (public, CDN-cached; the app's update check: every `AppRelease` key,
  `kind` and `apkTag` included; the app decides by `runtimeVersion`) and the Download page, which
  links the VERSIONED `apkUrl`, never replaced under a download.
- **An OTA latest serves its `apkTag` release's APK**: the Download page and `/download/apk` hand
  out that build (named after its own version, `apkVersionOf`), and a short line on the page says
  the newest update installs on first open.
- **The tagged release is the ONLY download source** (the rolling `apk-beta` release is gone).
  With no release known, the page links the GitHub releases list.
- **Never `releases/latest/…`**: release-please creates the release well before the app's run
  attaches its APK (an EAS build takes as long as Expo's queue does).
- **The Download button and QR point at `/download/apk`** (`app/download/apk/route.ts`), which
  redirects (302) to the versioned GitHub asset. GitHub serves it with the type it was uploaded
  with, `application/vnd.android.package-archive`, its filename and byte ranges, so Android's
  download manager installs it. An APK uploaded as `application/octet-stream` stalls at 100%
  and never offers to install: if `gh release upload` in app `scripts/release/attach.sh`
  changes, check the new asset's type on GitHub.
- **Never stream the APK through the site.** The route did once, and every download was the
  whole file (138 MB in 1.31.0) in Vercel's Fast Origin Transfer: the 10 GB Hobby allowance ran
  out and the account was paused on 2026-12-14. Crawlers are kept off the route in
  `app/robots.ts`.
- **Never link the GitHub asset URL from a phone-facing control**: the route picks the right APK
  (an OTA latest names an older tag's). Keep the URL as the checksum reference only.

## Release email

- **One card** (`lib/emails/templates/ReleaseEmail.tsx`): the version, one sentence, the
  release's highlights and a link to the rest. An APK release leads with "Download Metri
  <version>" to the download page; an OTA release says it installs itself the next time the app
  opens, and offers the download page only for a new phone.
- **Never the APK**: email apps open links in an embedded WebView where a file download silently
  does nothing. **`DownloadButtons`** (`components/marketing/DownloadButtons.tsx`) spots that
  WebView (`; wv)` in the user agent) and offers "Open in Chrome" (an `intent://` link) and
  copy-link instead of a button that can't work.
- **Highlights, never the changelog** (`releaseHighlights` in `highlights.ts`, pure and tested):
  up to five Features, then Bug Fixes to about six lines, each without its scope prefix (shown
  quietly under it), links, code ticks or commit references. "See all N changes" opens the
  GitHub release page, the email's only GitHub link.
- **Colours that hold in Gmail**: tables with `bgcolor` AND `background-color` on every table and
  cell, a dark-only scheme (`color-scheme` metas and `:root`), inline styles plus one media
  query for narrow screens. The logo is `public/brand/email-mark.png`, a PNG baked onto
  `emailTheme.card` with no transparency (`bun run gen:favicons` makes it; change both together),
  never an SVG. A domain in a change line gets a zero-width space after its dot, or Gmail links it.
- **Each recipient's language** (`user_profile.locale`); the subject follows the kind. The
  plain-text part is written out (`releaseEmailText`), never scraped from the tables.
- **On by default, one-click opt-out** (unsubscribe tokens: root, Auth & email). The app reads and
  writes the flag as `releaseEmails` on `/api/profile`.
- **`bun run email:preview`** renders both kinds in both languages from 1.26.0's real notes
  (`fixtures.ts`).
