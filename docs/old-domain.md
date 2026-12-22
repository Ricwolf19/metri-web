# Retiring metri.info

The site's first domain expires on **2027-06-13** and is not renewed (owner's call, 2026-12-03).
**Remove it from 2027-05-30**: once it lapses anyone can register it, and whatever still trusts or
calls it would trust or call them.

Until then it stays attached to the Vercel project **without a Vercel domain redirect**: pages
move to `siteUrl` in code (`lib/legacy-domain.ts`) while the API keeps answering for app builds
that call it, which a domain redirect would break.

## Removing it

1. **Nothing calls it.** Vercel's logs show no API request on the metri.info host: an app build
   older than the move would send its sign-in to the domain's next owner. Every build in use is on
   an OTA or APK from 2026-12-03 on.
2. **No account keeps an `@metri.info` email**, or its password resets reach that owner.
3. **The code is gone**: `grep -rn "metri.info\|legacy-domain\|LEGACY_ORIGINS\|movedPage"` returns
   only the `/docs/metri-info` redirect in `next.config.ts`, which is a path and stays. This file
   and its row in the root guide go too.
4. **The services are clean**: Vercel's domains, the Google OAuth client's origin and redirect
   URI, the reCAPTCHA key's domains, the Search Console property, Resend, and Porkbun's email
   forwarding.
