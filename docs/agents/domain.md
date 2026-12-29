# Domain docs

How the engineering skills use this repo's domain documentation. It is a **single-context** repo: one
glossary and one set of decisions, for the whole of it.

## Before exploring, read these

- [`GLOSSARY.md`](../../GLOSSARY.md): the project's words.
- The [area doc](../../AGENTS.md#read-before-touching) for what you are about to touch.
- The records in [`docs/adr`](../adr) whose titles touch that area.

## Use the glossary's vocabulary

When your output names a domain concept (an issue title, a refactor proposal, a hypothesis, a test
name), use the term as `GLOSSARY.md` defines it, not a word it lists under _Avoid_.

A concept the glossary lacks is a signal: either the project already has another word for it, or there
is a real gap to note for `/domain-modeling`.

`lib/glossary/data.ts` is a different thing: the fitness terms the site shows its readers. A new term
goes there only when a guide needs it explained.

## Flag ADR conflicts

If your output contradicts an ADR, say so rather than silently overriding it:

> _Contradicts ADR-0002 (opaque sync mirror), but worth reopening because…_
