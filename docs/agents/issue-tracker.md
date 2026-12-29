# Issue tracker: local files or GitHub

Specs and tickets live in one of two places, and **the dev chooses, once per feature**. Before
publishing a feature's first spec or ticket, ask:

> Should this go to local files in `.scratch/`, or to GitHub issues? GitHub issues are public.

Recommend local files for work still being shaped, and GitHub for work others should see or pick up.
Write the answer on the `Tracker:` line of the feature's `state.md`. Later sessions follow that line
instead of asking again.

## The feature folder

Every feature has a folder, whichever tracker it uses. Git ignores `.scratch/`, so it is private to
this machine.

```
.scratch/<feature-slug>/
├── state.md              where the feature stands: read first, updated last
├── spec.md               the spec (local tracker)
└── issues/
    └── 01-<slug>.md      one file per ticket, blockers first (local tracker)
```

`state.md` is what lets a new session continue without the old conversation:

```md
# <Feature>

Tracker: local | github (#12, #13)
Status: grilling | spec | tickets | building | done
Next: <the one thing to do next>

## Decided

- <decision>: <why, in a clause>

## Open

- <question>: <recommended answer>
```

- **Starting or resuming**: look in `.scratch/` for the feature. If its folder exists, read `state.md`
  and continue from `Next`. Otherwise create it.
- **During a grilling**: after each round of answers, move what was settled to `Decided` and rewrite
  `Open` and `Next`, before asking the next round. A session can end at any time.
- **When a decision outlives the feature**, it also goes to `GLOSSARY.md` or `docs/adr`, which git keeps.
- **In a git worktree** the folder is missing: use the one in the main checkout, the first path that
  `git worktree list` prints.

## Local files

- **Publish**: write `spec.md`, or the next `issues/<NN>-<slug>.md`.
- **Fetch**: read the file at the path or number given.
- **Triage role**: a `Status:` line near the top, with a role from [`triage-labels.md`](triage-labels.md).
- **Blocking**: a `Blocked by: 01, 02` line near the top.
- **Comments**: appended under a `## Comments` heading.
- **Close**: `Status: resolved`, with the outcome in a comment.

## GitHub

Issues on `Ricwolf19/metri-web`, through the `gh` CLI. Issues about the app go to its own repo: add
`-R Ricwolf19/metri-mobile`.

**Write each issue for anyone to read.** Account data, privacy requests and unfixed security problems
stay local: give those to the owner directly.

- **Publish**: `gh issue create`, then add the number to `Tracker:` in `state.md`.
- **Fetch**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List**: `gh issue list --state open --json number,title,body,labels,comments`.
- **Sub-issue**: `gh issue create --parent <parent>`, or `gh issue edit <parent> --add-sub-issue <child>`.
- **Blocking**: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<id>`,
  where `<id>` is the blocker's database id (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`), not its
  number. `issue_dependencies_summary.blocked_by` counts the blockers still open.

**PRs as a request surface: no.** _(`/triage` reads this flag. Set it to `yes` to triage outside PRs
like issues.)_

## Triage

`/triage` covers both places: open GitHub issues, and every `.scratch/*/issues/*.md` that isn't
resolved.

## Wayfinding

`/wayfinder` keeps a **map** with one **child** ticket per question, in the feature's tracker.

|          | Local                                                        | GitHub                                              |
| -------- | ------------------------------------------------------------ | --------------------------------------------------- |
| Map      | `map.md` in the feature folder                               | an issue labelled `wayfinder:map`                   |
| Child    | `issues/<NN>-<slug>.md` with a `Type:` line                  | a sub-issue labelled `wayfinder:<type>`             |
| Claim    | `Status: claimed`, saved before any work                     | `gh issue edit <n> --add-assignee @me`, first       |
| Resolve  | `## Answer`, `Status: resolved`, then a line in the map      | comment, close, then a line in the map              |
| Frontier | the lowest number that is open, unblocked and unclaimed      | the first open child with no blocker or assignee    |

Types are `research`, `prototype`, `grilling` and `task`. The line in the map goes under
Decisions-so-far: the gist and a link.
