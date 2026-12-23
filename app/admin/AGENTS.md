# Admin (`/admin`)

The operator's console: `app/admin`, `components/admin`, `lib/analytics`, `lib/social`,
`lib/messages` and the `listkit` lists (`lib/lists`), which the account history shares. EN-only. Repo-wide rules:
[root](../../AGENTS.md); Releases: [its guide](../../lib/releases/AGENTS.md).

## Every page

- **Await `requireAdmin` in the page itself, before any read.** A client navigation fetches only the
  page segment, so the layout's gate doesn't run for it. `admin-gate.test.ts` fails a page that
  forgets; server actions check `requireAdminActor`.
- **Its name, description and place in the sidebar are one entry** in `components/admin/nav.ts`. A new
  feature is a subsection of the section it belongs to; a placeholder never ships.
- **`loading.tsx` sits next to its `page.tsx`** (in a route group where a sibling would inherit it)
  and prints the real header over grey frames: titles render at once, only data waits.
- **Grids declare `grid-cols-1` below their breakpoint**: an implicit `auto` column grows to its
  widest child and pushes the page past a phone's edge.

## Analytics

- **Every card is a `SourceCard`** over one upstream, and degrades on its own. A reader returns null
  only on failure and `[]` for an answer with no rows.
- **Every card and headline number has an explainer** (`info="<page>.<id>"`,
  `lib/analytics/explainers`) that says what the reader really computes: changing a query, window or
  limit changes its entry. Tests hold both directions.
- **Every reader has a simulator** (`simulate.ts`), checked first, so `next dev` works without keys.
  It never answers in a deployed or test build.
- **HogQL never inlines request data**: it goes in `runHogQL`'s `values`; `lit` is for code constants.
- **A panel is keyed by `windowKey`**, so a new range shows loaders, not old numbers.
- **Public pages stay frameable by this site** (`SAMEORIGIN` / `'self'`): the heatmap preview is an
  iframe of the live page, and `DENY` blanks it. A framed page reads consent as declined, so the
  preview never tracks the admin.
- **Search Console caches with `use cache: remote`, never `fetch`'s data cache**: the hourly token
  would be part of the key and re-inspect every URL each hour, against a daily quota.
- **PostHog heatmaps must also be switched on in the project's settings.**
- **`SENTRY_API_TOKEN` must read both projects**, the site's and the app's; one it can't see reads
  as one that didn't answer.

## Lists

A `listkit` list is a config (`lib/lists/*`, `defineListConfig`), a `"use server"` fetcher running
`executeSqlList` on `lib/lists/pool.ts`, and a page that seeds it with `loadInitialList`. It speaks
text SQL with `$n` params, never Drizzle objects, and the config's filter ids are the column
whitelist's keys.

## Users

- **Signals are hints, never verdicts**: each label is neutral, and its hint names the innocent
  explanation.
- **Every signal has a SQL twin** (`SIGNAL_SQL`), held to the TypeScript by
  `users.integration.test.ts`: change both.
- **Never select a secret**: session tokens, `verification.identifier`, password hashes, OAuth
  tokens.
- **What the data can't say**: signing out deletes the session, so "No sign-in yet" also fits
  someone who signed out everywhere.

## Social

- **Nothing posts by itself**: a post leaves by copy, share link or the platform's studio, after a
  person reads it.
- **A platform's limits are one row in `DESTINATIONS`** (`lib/social/destinations.ts`) with the date
  and source they were checked against: re-check there.
- **AI drafts say nothing outside the guide and its citations** (`lib/social/draft.ts`): change the
  prompt's grounding rules with their test. Nothing is stored.

## Messages

Emails the operator writes to accounts, sent through Resend. Built here rather than on Resend's
Broadcasts, which would keep a copy of every account in its contact list and bill by contact.

- **Opt-in, always** (`user.news_emails`): the published guide (`content/docs/en/metri-web.mdx`)
  tells people the news comes only if they turn it on, so `messageAudience` holds every message to
  accounts that did, chosen addresses included.
- **Nobody gets one twice**: each person is claimed in `message_delivery` before the send, and the
  batch id is Resend's idempotency key. `send.integration.test.ts` holds the cases (a spent quota, a
  dead run, two runs at once, a stop): add one with any change to `send.ts`.
- **Scheduled by day, never by hour**: Vercel's Hobby plan runs a cron once a day, somewhere in its
  hour, and Resend's batch endpoint takes no schedule. `RUN_TIME` (`words.ts`) says when; change it
  with `vercel.json`.
- **A message that is on can't be edited**: stop it, which makes it a draft again.
- **A template's `[[blank]]` blocks the send** until it is filled in.
