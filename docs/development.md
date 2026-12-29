# Developing metrifitness.com

What a person does by hand, outside the code. `package.json` lists the scripts and
[`.env.example`](../.env.example) every variable, with what is off without it.

## Storage (Backblaze B2)

Profile photos live in a public B2 bucket. To turn uploads on:

1. **Create the bucket** with files **Public**. It needs no CORS rules: uploads go through the site.
2. **Set its lifecycle** to **Keep only the last version of the file**: each upload overwrites the
   account's one key, and B2 bills every old version until this rule clears it.
3. **Create an application key** restricted to that bucket, with **Read and Write** access. B2 shows
   it once; the master key never goes here.
4. **Fill the six `B2_*` variables** as `.env.example` describes. For `B2_PUBLIC_URL`, upload any file
   in B2's web UI and take its **Friendly URL** up to the bucket's name.
5. **Prove it** with `bun run storage:check`, which names the usual cause of each ✗. Only then copy
   the variables to Vercel.

## Screenshots

The README images in [`screenshots/`](./screenshots) are captured with Playwright from a local
production build served with the environment in `playwright.config.ts` (1440×900 desktop, 390×844
phone at 2×), saved as WebP.
