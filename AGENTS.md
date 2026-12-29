# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

# Metri Web — agent guide

metrifitness.com, the public web companion to the Metri mobile app: open calculators, guides and
libraries, optional accounts, and the APIs the app calls. This file holds what every change must
respect; everything else is behind a pointer. Paths are from this repo's root; one marked **app**
is in the mobile repo, checked out beside this one at `../metri-mobile`.

## Read before touching

| Touching                                                                              | Read                                                           |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **anything the app has too** (math, ids, tokens, copy, an API it calls), app releases | [`docs/two-repos.md`](docs/two-repos.md)                       |
| a route, metadata, Open Graph, JSON-LD, `proxy.ts`                                    | [`docs/routes.md`](docs/routes.md)                     |
| `/admin`, its analytics, any `listkit` list, the operator's messages                  | [`docs/admin.md`](docs/admin.md)                       |
| any component, a step flow (the knowledge check, the roadmap)                         | [`docs/components.md`](docs/components.md) |
| the landing, the app tour, the app phones                                             | [`docs/marketing.md`](docs/marketing.md) |
| a guide, the readers' glossary, citations, an MDX component                           | [`docs/guides.md`](docs/guides.md)             |
| sign-up, sign-in, sessions, photos, any email to an account                           | [`docs/auth.md`](docs/auth.md)                         |
| the food library, `/api/foods/*`                                                      | [`docs/foods.md`](docs/foods.md)                       |
| sync (`app/api/sync`, `lib/sync`), the purge cron                                     | [`docs/sync.md`](docs/sync.md)                                 |
| photo storage setup, the README's screenshots                                         | [`docs/development.md`](docs/development.md)                   |
| metri.info, or any change from 2027-05-30 on                                          | [`docs/old-domain.md`](docs/old-domain.md)                     |
| a name for a concept (an id, copy, an issue, a doc)                                   | [`GLOSSARY.md`](GLOSSARY.md)                                   |
| a technical choice that looks odd, before changing it                                 | [`docs/adr`](docs/adr)                                         |

Anything else has no doc: its rules are in the headers of its modules.

## Working here

- **Bun** installs and runs scripts (`package.json` lists them); Vercel builds on Node.
- **`bun run verify` is the gate**. CI adds `bun run knip` and a secret scan.
- **Migrations are authored locally** with `bun run db:generate` and committed; the deploy applies
  them. CI only ever reads `drizzle/`.
- **`cookies()`, `headers()` and route `params` are async**, and Cache Components is on.
- **Analytics, email, storage and the PWA are env-gated**: absent keys switch a layer off, never
  break a page. Bundled content renders with no database.

### Where a fact lives

**The code is the source of truth.** What a module does and why goes in its doc comment, beside
the thing that would make it wrong; numbers, layouts, file lists and prop names stay in the code.
The rest has one home each, and everywhere else points:

- **`docs/<area>.md`**, all in one flat folder as in the app's repo: an area's rules that reading its
  code can't tell you. An owner's call (dated), a rule that spans files, a contract with the other
  repo, a gotcha that cost an incident.
- **`docs/adr`**: why we made a choice that is hard to reverse. The area's doc states the rule and
  links the record.
- **`GLOSSARY.md`**: what a word means.

This is the repo's one `AGENTS.md`, and nothing loads a doc for you: the table above is the only way
in, so a new doc gets a row there. `lib/agent-docs.test.ts` fails on a pointer that leads nowhere.
`README.md` and `README.es.md` are for people: change them together.

## Agent skills

### Issue tracker

Local files in `.scratch/<feature>/` or public GitHub issues: ask the dev which, once per feature.
**Before a grilling session, a spec or a ticket, and to resume one**, read
[`docs/agents/issue-tracker.md`](docs/agents/issue-tracker.md): the feature's `state.md` carries it
from one session to the next.

### Triage labels

The five default role names. See [`docs/agents/triage-labels.md`](docs/agents/triage-labels.md).

### Domain docs

Single-context. See [`docs/agents/domain.md`](docs/agents/domain.md).

## Invariants

### Code

- **Arrow functions everywhere** (ESLint).
- **Design tokens** (`ink-*`, `accent`, `lime-*` in `app/globals.css`), never hex.
- **Dark only**: `:root` is the palette, so a `dark:` or `light:` variant never belongs.
- **i18n**: flat dotted keys, `es.ts` covering every `en.ts` key. Client components use `useT()`;
  Server Components take `locale` from the page and use `createT(locale)`.
- **State** is the URL, a Context provider or a Server Component's fetch; no store library.
- **Icons** come through the `@/components/icons` barrel.

### Data

- **Atomic writes use `db.batch()`**, never `db.transaction()`: our driver throws on it
  ([why](docs/adr/0001-neon-http-driver.md)).
- **Page-load reads of account data are `GET /api/me/*`** built with `serveOwn`, read through
  `readOwn` (its header says why a server action breaks). Server actions are for a person's
  clicks; catch their rejection.
- **Forms** are react-hook-form: Save disabled until `isDirty`, `reset(values)` after a save,
  `isSubmitting` the only pending flag, server errors through `setError` (`root.server` for the
  form). Live calculators are not forms: their state is the URL.
- **Gate features with `can(plan, feature)`** (`lib/entitlements.ts`), never on the plan's name.
  `subscription` is the billing truth; `user.plan` is a cache no client can write.
- **Stored formats are added to, never renamed**: ids, enum values, synced columns, JSON keys.

### Product

- **Claim only what the app ships** (`APP_FEATURES`, `lib/app-features.ts`). It logs water, but
  only reads steps, active energy and sleep live from Health Connect: never say it tracks them.
- **Premium is a work in progress** (owner's call, 2026-12-01): every surface shows that label,
  and none offers a way to request it. An account that has it keeps it.
- **Sync is paused** (`SYNC_PAUSED`, owner's call, 2026-12-01): surfaces that present the plan
  carry `SyncPausedNote`.
- **Account deletion and privacy requests go through the contact page** (owner's call,
  2026-12-01); GitHub issues are public, so they are for bugs and ideas.
- **The store launch is `appDistribution.status` turning `live`** (`lib/site.ts`): announce it the
  same day from `/admin/social`, whose checklist lights up then. Claim the handles before.
