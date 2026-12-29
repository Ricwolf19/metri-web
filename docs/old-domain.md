# Retiring metri.info

The site's first domain expires on **2027-06-13** and is not renewed (owner's call, 2026-12-03).
**Remove it from 2027-05-30**: once it lapses anyone can register it, and whatever still trusts or
calls it would trust or call them.

Until then, never give it a domain redirect in Vercel: that would break the API for the app builds
that still call it. `lib/legacy-domain.ts` moves the pages instead.

## Removing it

1. **Nothing calls it**: Vercel's logs show no API request on the metri.info host. An app build from
   before 2026-12-03 would send its sign-in to the domain's next owner.
2. **No account keeps an `@metri.info` email**, or its password resets reach that owner.
3. **The code is gone**: `grep -rn "metri.info\|legacy-domain\|LEGACY_ORIGINS\|movedPage"` returns
   only the `/docs/metri-info` redirect in `next.config.ts`, which is a path and stays. This file
   and its row in the root guide go too.
4. **The services are clean**: Vercel's domains, the Google OAuth client's origin and redirect URI,
   the reCAPTCHA key's domains, the Search Console property, Resend, and Porkbun's email forwarding.
