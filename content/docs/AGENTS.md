# Guides (`content/docs`) — agent guide

The MDX guides, the components they may use, the glossary and citations, and what the app's
generator needs from them. Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md).

These guides are also the app's knowledge base: app `scripts/sync-docs.ts` turns them into the
app's copy. A guide that builds here can still break the app; the last two sections say how.

## A guide

- **Both languages, one slug**: `content/docs/en/<slug>.mdx` and `content/docs/es/<slug>.mdx`,
  with the same `category` and `order`. EN serves at `/docs/<slug>`, ES at `/es/docs/<slug>`.
- **Frontmatter**: one `key: value` per line, each value written as JSON (a quoted string, a list
  of quoted strings, a number): `title`, `description`, `category` (one of `DOC_CATEGORIES`,
  `lib/docs/categories.ts`), `tags`, `order` and `updatedAt` (ISO date, the sitemap's
  `<lastmod>`). The site treats `tags`, `order` and `updatedAt` as optional; the app's generator
  requires `tags` and `order`.
- **Type**: the article renders in `longform` inside a `max-w-measure` column
  ([`components/AGENTS.md`](../../components/AGENTS.md#type)).
- **Citations** go in `DOC_SOURCES` (`lib/docs/sources.ts`), never in the body: the site and the
  app both print them as the guide's last section.
- **Open Graph**: each guide gets its `docCard` (sections and reading time) in both languages,
  held by `lib/og/cards.test.ts`.
- **Guides linked from code exist in both locales**, each held by its test: `FEATURED_DOCS`
  (`lib/docs/featured.ts`, the Learn menu), `ROADMAP_DOCS` (`lib/roadmap/steps.ts`) and the
  monthly email's tips (`lib/reports/tips.ts`).

## Components

Only these, written as shown (the app's converter matches them line by line):

- `<Callout type="tip|info|warning">…</Callout>`, with nothing after `</Callout>` on its line.
  Never hand-write a `<Callout>` that pitches the app: that is `<AppCallout>`.
- `<AppCallout feature="…" />` on a line of its own ([App tie-ins](#app-tie-ins)).
- `<NearbyLinks place="…" />` on a line of its own ([Near you](#near-you)).
- `<AppDemo id="…" />` on a line of its own: a live example the app draws with its real
  component (the app's converter turns it into a `metri-demo` block); the web draws a still
  figure that names it, labelled as interactive in the app, with no download link (that is
  `<AppCallout>`'s). The ids and their copy in both languages are `APP_DEMO_IDS` /
  `APP_DEMO_COPY` (`lib/docs/app-demos.ts`), a contract with the app's `DEMO_IDS`: an unknown
  id throws, and `lib/docs/app-demos.test.ts` holds the list, each guide's ids and the same
  demos in EN and ES.
- `<Term id="…">word</Term>` ([Glossary](#glossary)).
- `<MuscleBadge>word</MuscleBadge>`.

Nothing else: no other component, no lowercase HTML tag (`<br />`, `<sup>`), no `{…}` outside a
code fence. The app draws no HTML and its generator fails on what it can't convert; a new
component means teaching app `scripts/sync-docs/convert.ts` first.

## App tie-ins

- **Where a section describes something the app does, it names an `APP_FEATURES` id**
  (`lib/app-features.ts`; copy in `app.feature.<id>`, one sentence about what the app keeps on
  the phone). The roadmap's steps use the same ids ([roadmap guide](../../lib/roadmap/AGENTS.md)).
- **Claims stay true to the app as it ships**; the landing tour's `tour.*` copy is the reference.
  It logs water, but it only reads steps, active energy and sleep from Health Connect live and
  keeps none of them, so never claim it tracks them. An id the app loses goes, with its uses.
- **A guide ends that section with `<AppCallout feature="…" />`**: one per guide, two only for two
  different features, the same features in both locales (`lib/docs/app-callouts.test.ts`). It
  links only to the download page.

## Near you

- **`lib/nearby.ts` and `components/shared/NearbyLinks.tsx`**: keyless Google Maps searches
  (`gym`, `nutritionist`, `supplements`, `sporting-goods`: the app's places and words) that open
  the Maps app on a phone. No API key, no billing, never a location on our side; the results are
  Google's, not picks of ours.
- **A guide puts `<NearbyLinks place="…" />` at the end of a section the reader acts on in
  person**: one per section and a place once per guide (only `training-at-home` has two, the kit's
  store and the gym), never in a section with an `<AppCallout>`, the same places in EN and ES
  (`lib/docs/nearby-links.test.ts`). The roadmap's plan card shows `nearbyFor(answers)`.
- **Each click is `nearby_opened { place, surface }`**, the signal for whether a fuller map is
  worth building.
- **The app ports it** (app `src/features/nearby/nearby.ts`) and turns the tag into a
  `/nearby/<place>` link it must know: a new place needs the app's list too.

## Glossary

- **`lib/glossary/data.ts`** (`GLOSSARY`, drawn by `GlossaryView` on `/docs/glossary`): one
  bilingual entry per term, its `id` the anchor.
- **A guide links a term where it first explains it** with `<Term id="…">`, the same terms in EN
  and ES. `lib/glossary/data.test.ts` holds every id to an entry and every `related` guide to both
  locales. Common acronyms in prose are linked automatically (`components/docs/autoLinkTerms.tsx`).
- **The app's glossary prints these entries word for word** (plus its own terms the web lacks,
  app `appGlossaryTerms`), so a definition must hold for how the app uses the term.

## The app's generator

App `scripts/sync-docs.ts` (conversion in app `scripts/sync-docs/convert.ts`) runs in the app
repo and commits its output there. Besides every guide here it reads `GLOSSARY`, `DOC_SOURCES`,
`ROUTES` and `CALC_IDS` (`lib/i18n/routes.ts`), and these labels from `lib/i18n/{en,es}.ts`:
`docs.callout.tip|info|warning`, `docs.sourcesTitle`, `app.feature.<id>`, `nearby.title`,
`nearby.note` and `nearby.<place>`. Its run fails when:

- a guide uses a component or tag it can't convert, or malformed frontmatter;
- EN and ES differ in guides, categories or orders;
- a `category` is not in the app's `DOC_CATEGORIES` (app `src/features/docs/types.ts`; a new
  section also needs its `CATEGORY_LABEL`, app `src/features/explore/topics.ts`);
- a label key or one of those exports is renamed or reshaped, or one of those modules stops
  importing under plain Bun (keep them free of `server-only` and runtime Next imports);
- a guide takes an id the app writes by hand (app `src/features/docs/content/en/app-only.ts`,
  today `app-conventions`).

It also rewrites: guide links to `/docs/<id>` (a `#section` must name a real heading), calculator
paths to `/calculators/<id>` when the app has that calculator, and "Metri" to the app's
"metri" (all but "Metri Home"), so leave the brand out of other preset names ("the Progression
program").

## The app's tests on the generated guides

App `src/features/docs/docs.test.ts` and `app-links.test.ts` hold:

- **The app's manual is here**: getting-started reads `welcome`, `metri-web`, `metri-app`,
  `app-guide`, `body-and-nutrition`, `app-faq` in that order (then the app's own
  `app-conventions`), and `records-and-suggestions` and `training-at-home` sit in training. A
  change to what the app does is a change to these guides.
- **The app's screens link guides by slug** (`app-faq`, `records-and-suggestions`,
  `training-at-home`, `when-to-test-rm`, `reading-your-numbers` and each calculator's guide):
  never rename one.
- **`app-guide`'s headings name the app's four tabs**, and "(X tab)" anywhere names only those
  tabs. A tab's header row is the title, the inbox's bell, the book and the gear (the app,
  2026-12-02: the avatar and the beta flask left it), so no guide sends anyone to an avatar.
  The gear's menu is Settings, Account & sync (sync, the plan and the Beta program in one
  sheet), Notifications, Terms & Privacy and Sign out. Search is the pull at the top of a tab
  (the gear also carries a Search action for screen readers), never a menu entry.
- **While the app's `SYNC_PAUSED` is on**, `app-faq` and `metri-app` say Premium sync is "paused
  for now" and never read out the sync line's colours (no line shows while it is paused).

After changing a guide, the glossary, the citations or those labels, run `bun scripts/sync-docs.ts`
in the app repo when you work in both; otherwise the app picks the change up on its next run.
