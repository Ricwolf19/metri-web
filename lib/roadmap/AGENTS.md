# Roadmap (`lib/roadmap`, `components/roadmap`)

`/roadmap`: a diagnostic (`diagnostic.ts`) → a phase, pace and block (`recommend.ts`, from the
`choosing-your-phase` guide's tables: change both together) → ordered steps (`steps.ts`). The app
opens it. Repo-wide rules: [root](../../AGENTS.md); the intro and `FlowBar`:
[step flows](../../components/AGENTS.md#step-flows-the-knowledge-check-the-roadmap).

- **Only the person ticks a step**: a saved calculation or a synced weigh-in doesn't mean it was
  learned.
- **A signed-in result stays a draft on the page** until they press "Keep this plan", since a shared
  browser must never hand one person's answers to the next. A visitor's draft found at sign-in is
  offered, never saved on its own.
- **A failed read is never "no plan"**, or the next save overwrites the real one.
- **Answers, step ids and phases are stored** (`parseRoadmap` guards both stores): add, never rename.
- **A step the app carries out sets `app`** to an `APP_FEATURES` id
  ([app tie-ins](../../content/docs/AGENTS.md#app-tie-ins)).
- **`?goal=` opens the diagnostic with the goal answered**: shared and campaign links use it, though
  no page here does.
