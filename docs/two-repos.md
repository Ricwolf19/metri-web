# Two repos, one product

The contracts between this repo and the app (`Ricwolf19/metri-mobile`, checked out at
`../metri-mobile`). Change both sides together.

## Who leads

- **The app leads its data**: the exercise catalog, the foods, the programs and the warm-ups are
  copies here. Change the app, then copy (`scripts/sync-foods.ts`, `scripts/sync-programs.ts`; the
  exercise catalog by hand). The tests that catch drift skip without the app's checkout, as in CI:
  run `bun run test` locally.
- **This repo leads the knowledge base**: the app generates its guides from `content/docs`
  ([what can break it](guides.md#the-apps-generator)).
- **A new synced table deploys here first** ([sync](sync.md)).

## Contracts

A module mirrored from the app names its twin in its header, or shares its filename. These don't, or
break in a way neither file shows:

- **Calculators**: the math (`lib/calculations`), the fields (`lib/calculators/configs`), the groups
  and the prefill are app `src/features/calculators` and `TOOL_GROUPS` in app
  `src/features/explore/topics.ts`. Changed on one side only, the two quote different numbers for the
  same body, and only the app has a test for it. A new calculator goes to both, or into
  `WEB_ONLY_CALCS` (`lib/calculators/groups.ts`).
- **"Find your plan"** (`/programs`): its rules are copied, its words are not. `programs.fit.*` here
  follows the app's `fit.*`.
- **Paths the app opens**: `/download`, `/contact`, `/quiz`, `/roadmap`, `/reset-password`, every
  calculator and `/s/<id>`, with their ES paths. Keep or redirect them, and a calculator's field
  names, which are its link's parameters (app `src/features/beta/links.ts`,
  `email-links.ts` and `web-link.ts`).
- **Password length**: `lib/auth/password.ts` and app `src/features/auth/credentials.ts`.
- **Sign-in**: `expo()` and the `metri://` origin in `lib/auth/server.ts` are what let the app in.
- **Design tokens**: `app/globals.css` and app `src/theme/tokens.ts`.
- **Privacy**: "Online features in the app" in `lib/legal/content.ts` is copied word for word in app
  `src/features/legal/content.ts`.
- **Releases**: app `.github/workflows/release.yml` and `release-finish.yml` call
  `app/api/releases/notify`; app builds already installed read `app/api/latest-version` and
  `app/api/profile`, so their keys are added, never renamed. The APK stays on GitHub
  ([why](adr/0003-apk-served-by-github.md)), which serves the type app `scripts/release/attach.sh`
  gave it: anything but `application/vnd.android.package-archive` stalls the install at 100%.
- **These docs**: the app cites `docs/sync.md` ("Before sync resumes"), the foods doc and the guides
  doc by path. Moving one is a change there too.
