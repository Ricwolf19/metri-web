# Knowledge check (`/quiz`) — agent guide

The knowledge check: `lib/quiz` and `components/quiz`. Repo-wide rules:
[root `AGENTS.md`](../../AGENTS.md); the intro, `FlowBar` and `Stage`:
[`components/AGENTS.md`](../../components/AGENTS.md#step-flows).

- **The web is the quiz's home.** `areas.ts` and the first sixteen questions of `content.ts` came
  from the app's former `src/features/quiz`, removed from the app on 2026-10-20; the app now opens
  `/quiz` (`/es/test`). The area ids are a stored format here (localStorage, `quiz_attempt`): add,
  never rename.
- **It never moves on by itself**: after each answer the explanation stays until the reader
  presses Next.
- **A full diagnostic.** Every (area, level) cell is asked twice with two different questions
  (thirty-two in all, `QUIZ_LENGTH`), level by level with the areas rotated and the option order
  shuffled per attempt. A level counts only when both answers are right.
- **Results** keep the shape the app used, `Record<QuizArea, 0..4>`, and add every miss. They
  live in the browser's localStorage for everyone and in `quiz_attempt` for any signed-in account
  (`can(plan, "history")` is the one switch if that ever narrows).
- **Shared results live on `/quiz/result`** (`lib/quiz/metadata.ts`), because an indexable page's
  metadata never reads `searchParams` ([`app/AGENTS.md`](../../app/AGENTS.md#metadata)).
- **It recommends guides; it never locks one.**
- **Writing rule** (`lib/quiz/content.test.ts`): the right answer must not be the longest option
  more often than chance, and never by a wide margin.
- **The intro.** The page opens with `QuizIntro`: facts in the hero, Start, how it works, the
  areas and levels it scores. Every number in it, the hero and the page's metadata comes from the
  code (`QUIZ_LENGTH`, `QUIZ_MINUTES`, `QUIZ_AREAS`, `QUIZ_MAX_LEVEL`), never typed.
- **A reader with a last result** gets that map with "Take it again" in the intro's place.
