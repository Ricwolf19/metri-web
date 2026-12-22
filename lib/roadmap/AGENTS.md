# Roadmap (`/roadmap`) — agent guide

The roadmap: `lib/roadmap` and `components/roadmap`. Repo-wide rules:
[root `AGENTS.md`](../../AGENTS.md); the intro, `FlowBar` and `Stage`:
[`components/AGENTS.md`](../../components/AGENTS.md#step-flows).

- **What it is**: a ten-question diagnostic (`QUESTIONS`, `lib/roadmap/diagnostic.ts`) →
  `recommend()` (`recommend.ts`: phase, pace and block length from the `choosing-your-phase`
  guide's tables; body fat sets the direction, experience the pace, a long diet earns a
  maintenance block first) → ordered steps in four stages (`steps.ts`), each linking a guide or a
  calculator. The app opens it at `/roadmap` (`/es/ruta`).
- **Only the person ticks a step.** A saved calculation, a quiz attempt or a synced weigh-in
  doesn't mean the step is learned, so nothing the account shows ticks one.
- **Every result starts as a draft**, and the test can be retaken at any time. `RoadmapStatus`
  says where the draft lives:
  - a visitor's lives in localStorage and is labelled temporary;
  - a signed-in result lives on the page only (a shared browser never hands one person's answers
    to the next) until the person presses "Keep this plan" (`keepRoadmap`), which writes it to
    the `roadmap` row and moves the plan it replaces into the history;
  - a visitor's plan still in the browser at sign-in is offered as that draft, never saved on its
    own.
- **A failed read is never "no plan"**, or the next save would overwrite it. The saved plan loads
  through `GET /api/me/roadmap` (root, page-load reads).
- **A stored format.** `parseRoadmap` (`state.ts`) guards both stores. Answers, step ids and
  phases are stored: add values, never rename them.
- **Guides a step links exist in both locales** (`ROADMAP_DOCS`).
- **App tie-ins**: a step the app carries out sets `app`, an `APP_FEATURES` id
  ([guides](../../content/docs/AGENTS.md#app-tie-ins)); the timeline shows one quiet line under
  its links, linking only to the download page, until the step is ticked.
- **Near you**: the plan card shows `nearbyFor(answers)` (`lib/roadmap/nearby.ts`).
- **The intro.** The page opens with `RoadmapIntro`: facts in the hero, Start, how it works, and a
  preview drawn from the code (`PHASES` with their `BLOCK_WEEKS`; `STAGE_OUTLINE`, each stage's
  steps every plan has; the question count and `DIAGNOSTIC_MINUTES`). The diagnostic
  opens on its first question. A returning reader's plan replaces the intro under the same hero.
- **A link can choose the goal**: `?goal=lose_fat` (`GOAL_PARAM`, read by `goalFromParam`; a
  shared or campaign link, since the landing dropped its goal picker) opens the diagnostic straight away on its second question, the goal
  answered, for someone with no plan; someone with a plan sees it. The page's Suspense (its
  intro) covers the search params, and `generateMetadata` never reads them.
