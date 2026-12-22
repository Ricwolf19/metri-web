# Knowledge check (`lib/quiz`, `components/quiz`)

`/quiz`, which the app opens too. Repo-wide rules: [root](../../AGENTS.md); the intro, `FlowBar` and
`Stage`: [step flows](../../components/AGENTS.md#step-flows-the-knowledge-check-the-roadmap).

- **It never moves on by itself**: the explanation stays until the reader presses Next.
- **It recommends guides and locks none.**
- **A level counts only when both of its questions are right**; every (area, level) cell is asked
  twice with different questions.
- **Area ids and the result shape are stored** (localStorage, `quiz_attempt`): add, never rename.
- **Numbers in the copy come from the code** (`QUIZ_LENGTH`, `QUIZ_MINUTES`…), never typed.
- **The right answer isn't given away by its length** (`content.test.ts` measures it).
- **Shared results live on `/quiz/result`**, since an indexable page's metadata never reads
  `searchParams`.
