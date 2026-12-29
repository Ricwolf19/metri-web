# Serve the APK from GitHub, never through the site

`/download/apk` redirects to the APK on its GitHub release (2026-12-14). It used to stream the file,
because GitHub served it with a type Android refused to install. Each download then counted in full
against Vercel's transfer allowance, and on 2026-12-14 that paused the whole account. GitHub now
serves the type each file was uploaded with, so the reason to stream is gone.

## Consequences

- Installs depend on the type set at upload: a wrong one stalls Android at 100%.
- Links on the site still point to `/download/apk`, which picks the right APK when the newest release
  is an OTA release.
