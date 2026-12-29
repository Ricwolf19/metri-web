# Metri Web

The words this repo is built with. One word per concept, in code, docs, issues and commits; the
`_Avoid_` words may live on in ids, URLs and on-screen copy. The fitness terms the site teaches its
readers (BMR, RIR, hypertrophy…) are content, in [`lib/glossary/data.ts`](lib/glossary/data.ts).

## Product

**Site**:
metrifitness.com, the web half of Metri: calculators, guides, libraries and accounts.
_Avoid_: web app, platform

**App**:
The Metri Android app, which lives in its own repo. "The app" never means this site.
_Avoid_: mobile, client

**Contract**:
A shape, id or rule the site and the app must agree on, so both sides change together.

**Owner**:
The person who decides the product. An _owner's call_ is their dated decision, reversed only on
their word.

**Operator**:
The person working in the admin console.
_Avoid_: admin (the place, not the person)

## People and plans

**Visitor**:
Someone using the site without signing in.
_Avoid_: guest, anonymous user

**Account**:
A person's optional sign-in, one for both the site and the app.
_Avoid_: user, member

**Profile**:
What an account states about its person, such as sex, age, height and units.
_Avoid_: account

**Local mode**:
The app used with no account: everything stays on the phone.
_Avoid_: offline mode (the app works offline with an account too)

**Plan**:
What an account is on: free or Premium. A training plan is a **Program**; a personal plan of steps
is a **Roadmap**.
_Avoid_: tier, subscription (the billing record behind a plan)

**Premium**:
The plan that unlocks sync.
_Avoid_: Pro, paid plan (nothing is charged)

**Signal**:
A neutral hint about an account shown to the operator, never a verdict.
_Avoid_: flag, score

## Learning

**Knowledge base**:
The guides, the readers' glossary and the citations, taken together.

**Guide**:
A bilingual article that teaches readers one subject. Files written for agents and developers are
_docs_.
_Avoid_: article, post, doc

**Calculator**:
An interactive formula whose inputs make a shareable link.
_Avoid_: tool

**Prefill**:
The starting values a calculator takes from what an account already told Metri.
_Avoid_: defaults (the same for everyone)

**Knowledge check**:
The adaptive set of questions that maps what a person knows and what to read next.
_Avoid_: quiz, test, exam

## Roadmap

**Roadmap**:
The ordered steps a person follows for their phase, worked out from their diagnostic.
_Avoid_: plan

**Diagnostic**:
The short intake a roadmap is worked out from.
_Avoid_: survey, onboarding

**Phase**:
The nutrition direction a person is in: cut, recomp, maintain or bulk. A stretch of a program is a
**Program phase**.
_Avoid_: goal (one of the diagnostic's answers), diet

**Lead-in**:
The weeks at maintenance before a phase starts, to build foundations or to break a long diet.

**Block**:
One run of a phase, in weeks. A distant target takes several.

## Training

**Exercise catalog**:
The built-in exercises and the muscles each one trains. Its public pages are the _exercise library_.
_Avoid_: exercise database

**Program**:
A built-in training plan of several weeks.
_Avoid_: plan, preset, template

**Focus**:
The half of the body a program gives more sets to: balanced, lower body or upper body. Each focus is
its own program, listed as one.
_Avoid_: variant, goal

**Program phase**:
A stretch of weeks in a program with one purpose, made of one or more routines.
_Avoid_: phase on its own, block

**Routine**:
A set of training days repeated for a number of weeks inside a program.
_Avoid_: split, workout

**Muscle head**:
The smallest division of a muscle that an exercise is credited to.
_Avoid_: muscle group (a broader category)

**Fractional set**:
A set weighted by involvement: one for a primary muscle head, half for a secondary one.
_Avoid_: effective set

**Body map**:
The figure that colours each muscle head by its recent training.
_Avoid_: muscle map, heatmap (the analytics view of a page's clicks)

## Foods

**Food catalog**:
The staples and the USDA foods that the site and the app both carry. Its public pages, with the
packaged foods, are the _food library_.
_Avoid_: food database

**Staple**:
A common food from the short hand-picked list in the food catalog.
_Avoid_: basic, generic food

**Packaged food**:
A branded product known by its barcode, from Open Food Facts.
_Avoid_: branded food

**Online search**:
A live search of USDA's database, for foods the food catalog lacks.

## Sync

**Sync**:
Premium's exchange of the app's data between a person's devices, through the site.
_Avoid_: cloud backup (photos and reminders never leave the phone)

**Mirror**:
The latest state of every synced row, as the site holds it.
_Avoid_: backup, history

**Tombstone**:
A mirrored row that records a deletion, so the other devices learn of it.

**Reading**:
The latest value of a body measurement that the app synced, such as weight or waist.
_Avoid_: metric

## Releases and email

**Release**:
A published version of the app: an _APK release_ brings a new file to install, an **OTA release**
does not.
_Avoid_: build, deploy (the site's own)

**OTA release**:
A release that updates an installed app in place, on top of an earlier APK release.
_Avoid_: patch, hotfix

**Monthly email**:
The opt-in email about the month that ended, in one of two editions: the report or the tips.
_Avoid_: newsletter

**Message**:
An email the operator writes to accounts that opted in to news.
_Avoid_: broadcast, campaign, newsletter
