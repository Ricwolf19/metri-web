# Two repos, one product

The contracts between this repo and the app (`Ricwolf19/metri-mobile`, checked out at
`../metri-mobile`). Change both sides together; the app's `AGENTS.md` describes them from its side.

## Who leads

- **The app leads its data**: the exercise catalog, the foods, the programs and the warm-ups are
  copies here. Change the app, then copy (`scripts/sync-foods.ts`, `scripts/sync-programs.ts`; the
  exercise catalog by hand). Each copy's test compares it to the app's checkout and skips where there
  is none, as in CI: run `bun run test` locally.
- **This repo leads the knowledge base**: the app generates its guides from `content/docs`
  ([what can break it](../content/docs/AGENTS.md#the-apps-generator)).
- **A new synced table deploys here first**: one unknown table fails the app's whole push.
- **Calculator math changes on both sides at once**, or the two quote different numbers for the
  same body.

## Contracts

| Contract               | This repo                                                                                                                    | App                                                                                                                                                |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sync tables, protocol  | `lib/sync/contract.ts`, [`docs/sync.md`](sync.md)                                                                            | `src/features/sync/tables.ts`, `src/features/sync/paused.ts`                                                                                       |
| Calculator math        | `lib/calculations`                                                                                                           | `src/features/calculators/math`                                                                                                                    |
| Calculator fields, ids | `lib/calculators/configs`, `CALC_IDS`, `CALC_GROUPS`                                                                         | `src/features/calculators/configs`, `TOOL_GROUPS`                                                                                                  |
| Calculator prefill     | `lib/calculators/prefill.ts`, `lib/calculators/facts.ts`                                                                     | `src/features/calculators/prefill.ts`, `src/features/calculators/facts.ts`                                                                         |
| Plate racks            | `PLATE_SETS` in `lib/calculations/strength.ts`                                                                               | `src/features/training/plate-math.ts`                                                                                                              |
| Knowledge base         | `content/docs`, `lib/glossary`, `lib/docs/sources.ts`, `lib/i18n/routes.ts`                                                  | app `scripts/sync-docs.ts` writes its copy                                                                                                       |
| Releases, APK or OTA   | `app/api/releases/notify`, `lib/releases`                                                                                    | `.github/workflows/release.yml`, `.github/workflows/release-finish.yml`                                                                            |
| Update check           | `app/api/latest-version`                                                                                                     | `src/features/release/useAppUpdate.ts`                                                                                                             |
| Profile                | `app/api/profile`                                                                                                            | `src/features/auth/profile-sync.ts`                                                                                                                |
| Sign-in                | Better Auth with `expo()` in `lib/auth/server.ts`                                                                            | `src/features/auth/auth-client.ts`                                                                                                                 |
| Sign-up rules          | `lib/auth/display-name.ts`, `lib/auth/password.ts`                                                                           | `src/features/auth/display-name.ts`, `src/features/auth/credentials.ts`                                                                            |
| Paths the app opens    | `/download`, `/contact`, `/quiz`, `/roadmap`, `/reset-password` and their ES paths: keep or redirect                         | `src/features/beta/links.ts`, `src/app/(auth)/forgot-password.tsx`                                                                                 |
| Design tokens          | `app/globals.css`                                                                                                            | `src/theme/tokens.ts`                                                                                                                              |
| Entitlements           | `lib/entitlements.ts` (`history` is web-only)                                                                                | `src/features/auth/entitlements.ts`                                                                                                                |
| Muscle model, catalog  | `lib/training/muscles.ts`, `lib/training/muscle-load.ts`, `lib/training/catalog.ts`                                          | `src/features/training/muscles.ts`, `src/features/training/muscle-load.ts`, `src/features/training/exercises.seed.ts`                              |
| Exercise library       | `lib/training/exercise-names.ts`, `lib/training/exercise-content.ts`, `lib/training/catalog-rest.ts`                         | `src/features/training/exercise-content.ts`, `src/features/training/catalog-rest.ts`                                                               |
| Programs, warm-ups     | `lib/programs/data`                                                                                                          | `src/features/training/programs`, `src/features/training/warmup-content.ts`                                                                        |
| Food catalogue         | `lib/foods/data`, `lib/foods/amounts.ts`, `lib/foods/packaged.ts`, `lib/foods/search.ts`                                     | `src/features/nutrition`                                                                                                                           |
| Online food search     | `app/api/foods`, `lib/foods/normalize.ts`, `lib/foods/fixtures`                                                              | `src/features/nutrition/online/usda.ts` and its copied fixtures                                                                                    |
| Online features policy | "Online features in the app" in `lib/legal/content.ts`                                                                       | `src/features/legal/content.ts`, `src/features/online/features.ts`                                                                                 |
| Body math, map colours | `lib/body/sites.ts`, `lib/body/weekly.ts`, `lib/body/map.ts`                                                                 | `src/features/body/sites.ts`, `src/features/body/weekly.ts`, `src/features/training/muscle-colors.ts`                                              |
| Near you               | `lib/nearby.ts`                                                                                                              | `src/features/nearby/nearby.ts`                                                                                                                    |

The quiz areas (`lib/quiz/areas.ts`) came from the app, which dropped its quiz on 2026-10-20: a
stored format here only.
