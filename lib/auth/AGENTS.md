# Accounts, sign-in and account email (`lib/auth`, `lib/emails`, `lib/storage`)

Better Auth serves this site and the app. Each module's header explains its own mechanism; these
are the rules that hold across them. Repo-wide rules: [root](../../AGENTS.md).

## Sign-up and sign-in

- **Better Auth hooks refuse by throwing `APIError`; its email callbacks never throw**, they log
  (`auth.email.*` in Vercel's logs).
- **"The user never got the email"** almost always means the sender is still Resend's restricted
  `onboarding@resend.dev`: verify a domain and set `AUTH_FROM_EMAIL`.
- **Auth emails leave the user's name out**, or the sign-up form relays spam to any address typed.
- **A header claiming to be the app proves nothing** (`sign-up-gate.ts`): it skips the captcha, so
  it gets its own tighter limit.
- **A provider link never inherits an unproven password** (`ownership.ts`). Keep
  `trustedProviders` empty: a link needs Google or GitHub to vouch for the address.
- **Every new Better Auth error code is mapped in `authErrorMessage`** (`errors.ts`); a raw
  `res.error.message` leaks English into Spanish.
- **Limits live in code** (`RATE_LIMITS`, `PASSWORD_LENGTH`): edit and redeploy.
  `BETTER_AUTH_RATE_LIMIT_ENABLED=false` is the one env kill switch.
- **`/update-user` is off over HTTP**: names and photos change through the settings actions, which
  validate them.

## A person's data

- **A new table keyed to a user joins `OWNED_DATA`** (`unverified.ts`, held by its test), so the
  monthly purge of never-used sign-ups sees it. The privacy policy promises that purge: change
  both together.
- **Every path that deletes a user calls `removeAvatar`**, best-effort.
- **Uploads go through a scope** (`lib/storage/scopes.ts`). Mount only uploaderkit's upload
  handler: its remove, view and sign handlers act on any key a client names. `user.image` is
  written from the URL storage built, never one a client sent.

## Email to accounts

- **`AUTH_FROM_EMAIL` is the one sender** for everything an account receives (`sender.ts`).
- **Each list has its own unsubscribe tokens** (`EmailList`, `unsubscribe.ts`), keyed off
  `BETTER_AUTH_SECRET`: rotating it dead-links every email sent.
- **A GET never unsubscribes** (link scanners follow links); the page's form and the RFC 8058 POST
  do.
- `bun run email:preview` renders every template.
