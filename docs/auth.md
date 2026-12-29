# Accounts and their email (`lib/auth`, `lib/emails`, `lib/storage`, `lib/reports`)

Better Auth serves this site and the app. Each module's header explains its own mechanism and why it
is safe: read it before changing one. These rules span files.

- **Map every new error code in `authErrorMessage`** (`lib/auth/errors.ts`): unmapped, the person
  reads only a generic error, and a raw `res.error.message` leaks English into Spanish.
- **Every path that deletes a user removes their photo** (`removeAvatar`, or `removeAvatars` for
  many), best-effort: no database cascade reaches the bucket.
- **The monthly purge of never-used sign-ups is promised in the privacy policy**
  (`lib/legal/content.ts`). Its condition (`lib/auth/unverified.ts`), its schedule (`vercel.json`)
  and that text change together.
- **The monthly email is opt-in, always**: it carries body data, and the published guide
  (`content/docs/en/metri-web.mdx`) promises it.
