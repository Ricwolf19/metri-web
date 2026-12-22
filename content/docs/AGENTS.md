# Guides (`content/docs`)

The MDX guides, the components they may use, the glossary and the citations. They are also the
app's knowledge base: app `scripts/sync-docs.ts` turns them into the app's copy, so **a guide that
builds here can still break the app**. Repo-wide rules: [root](../../AGENTS.md).

## A guide

- **Both languages, one slug** (`en/<slug>.mdx`, `es/<slug>.mdx`), same `category` and `order`.
- **Frontmatter is one `key: value` per line, each value written as JSON**: `title`, `description`,
  `category` (`DOC_CATEGORIES`), `tags`, `order`, `updatedAt`. The app requires `tags` and `order`.
- **Citations go in `DOC_SOURCES`** (`lib/docs/sources.ts`), never in the body.
- **Never rename a slug**: the app's screens, `FEATURED_DOCS`, `ROADMAP_DOCS` and the monthly tips
  link them.

## Components

The app's converter matches these line by line, so write them exactly so, each block on a line of
its own:

- `<Callout type="tip|info|warning">…</Callout>`, nothing after the closing tag.
- `<AppCallout feature="…" />`, the only way a guide pitches the app.
- `<NearbyLinks place="…" />`.
- `<AppDemo id="…" />`, a live example in the app and a still figure here; ids are `APP_DEMO_IDS`.
- `<Term id="…">word</Term>` and `<MuscleBadge>word</MuscleBadge>`, inline.

Nothing else: no other component, no lowercase HTML tag, no `{…}` outside a code fence. A new
component starts in app `scripts/sync-docs/convert.ts`.

## App tie-ins

- **A section describing something the app does ends with `<AppCallout>`**, naming an
  `APP_FEATURES` id (`lib/app-features.ts`): one per guide, two only for two different features, the
  same in both locales.
- **An id the app loses goes, with its uses.**

## Near you

- **`<NearbyLinks>` ends a section the reader acts on in person**: one per section, a place once per
  guide, never beside an `<AppCallout>`, the same places in both locales.
- **It is keyless Google Maps searches** (`lib/nearby.ts`): no API key, no location on our side, and
  the results are Google's, not our picks. A new place needs the app's list too.

## Glossary

- **`lib/glossary/data.ts`** is one bilingual entry per term; a guide links a term where it first
  explains it.
- **The app prints the entries word for word**, so a definition holds for how the app uses the term.

## The app's generator

It reads every guide here plus `GLOSSARY`, `DOC_SOURCES`, `ROUTES`, `CALC_IDS` and the labels
`docs.callout.*`, `docs.sourcesTitle`, `app.feature.*` and `nearby.*`. Its run fails when:

- a guide uses a component, tag or frontmatter it can't convert, or EN and ES differ;
- a `category` is not in the app's own `DOC_CATEGORIES`;
- one of those labels or exports is renamed or reshaped, or its module stops importing under plain
  Bun: keep them free of `server-only` and runtime Next imports;
- a guide takes an id the app writes by hand (app `src/features/docs/content/en/app-only.ts`).

It rewrites "Metri" to the app's "metri", so leave the brand out of preset names ("the Progression
program").

## The app's manual lives here

The getting-started guides (`welcome` through `app-faq`), `records-and-suggestions` and
`training-at-home` describe the app itself: **a change to what the app does is a change to these
guides**. App `src/features/docs/docs.test.ts` and `app-links.test.ts` hold their order, their tab
names and what they say while sync is paused; read them before editing one.

After changing a guide, the glossary, the citations or those labels, run `bun scripts/sync-docs.ts`
in the app repo when you work in both; otherwise the app picks it up on its next run.
