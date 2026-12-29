# Guides (`content/docs`)

The MDX guides are also the app's knowledge base: app `scripts/sync-docs.ts` turns them into the
app's copy, so **a guide that builds here can still break the app**, and no test here catches it.

## A guide

- **Both languages, one slug** (`en/<slug>.mdx`, `es/<slug>.mdx`), same `category` and `order`.
- **Frontmatter is one `key: value` per line, each value written as JSON.** Here `tags` and `order`
  are optional; the app requires them.
- **Citations go in `DOC_SOURCES`** (`lib/docs/sources.ts`), never in the body.
- **`choosing-your-phase` holds the same tables as `lib/roadmap/recommend.ts`**: change both together.
- **Never rename a slug**: the app's screens, `FEATURED_DOCS`, `ROADMAP_DOCS` and the monthly tips
  link them.

## Components

The app's converter matches these line by line, so write them exactly so. The first four are blocks,
each on a line of its own:

- `<Callout type="tip|info|warning">…</Callout>`, nothing after the closing tag.
- `<AppCallout feature="…" />`, the only way a guide pitches the app: it ends a section describing
  something the app does.
- `<NearbyLinks place="…" />` ends a section the reader acts on in person.
- `<AppDemo id="…" />`, a live example in the app and a still figure here.
- `<Term id="…">word</Term>`, where a guide first explains the term, and
  `<MuscleBadge>word</MuscleBadge>`, inline.

Nothing else: no other component, no lowercase HTML tag, no `{…}` outside a code fence. A new
component starts in app `scripts/sync-docs/convert.ts`.

## The app's generator

It reads every guide here plus `GLOSSARY`, `DOC_SOURCES`, `ROUTES`, `CALC_IDS` and the labels
`docs.callout.*`, `docs.sourcesTitle`, `app.feature.*` and `nearby.*`. Its run fails when:

- a guide uses a component, tag or frontmatter it can't convert, or EN and ES differ;
- a `category` is not in the app's own `DOC_CATEGORIES`;
- one of those labels or exports is renamed or reshaped, or its module stops importing under plain
  Bun: keep them free of `server-only` and runtime Next imports;
- a guide takes an id the app writes by hand (app `src/features/docs/content/en/app-only.ts`).

It rewrites "Metri" to the app's "metri", all but "Metri Home", so leave the brand out of the other
preset names ("the Progression program").

After changing a guide or anything it reads, run `bun scripts/sync-docs.ts` in the app repo when you
work in both; otherwise the app picks it up on its next run.

## The app's manual lives here

The `getting-started` guides, `records-and-suggestions` and `training-at-home` describe the app
itself: **a change to what the app does is a change to these guides**. App
`src/features/docs/docs.test.ts` and `app-links.test.ts` hold their order, their tab names and what
they say while sync is paused; read them before editing one.
