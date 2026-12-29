<p align="center">
  <b>English</b> · <a href="./README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://metrifitness.com"><img src="./public/brand/icon-512.png" alt="Metri" width="88" height="88" /></a>
</p>

<h1 align="center">Metri</h1>

<p align="center">
  <b>Track. Progress. Evolve.</b><br />
  Free fitness calculators, sourced guides and a plan to start from on the web,<br />
  and an offline-first Android app for the sets, meals and weigh-ins in between.
</p>

<p align="center">
  <a href="https://metrifitness.com"><img src="https://img.shields.io/website?url=https%3A%2F%2Fmetrifitness.com&label=metrifitness.com&labelColor=18181b&up_color=bef82b&up_message=online" alt="metrifitness.com status" /></a>
  <a href="https://metrifitness.com/download"><img src="https://img.shields.io/badge/Android-beta%20APK-bef82b?logo=android&logoColor=white&labelColor=18181b" alt="Android beta APK" /></a>
  <a href="https://github.com/Ricwolf19/metri-web/actions/workflows/ci.yml"><img src="https://github.com/Ricwolf19/metri-web/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs&labelColor=18181b" alt="Next.js 16" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-bef82b?labelColor=18181b" alt="License: MIT" /></a>
</p>

<p align="center">
  <a href="https://metrifitness.com">Website</a> ·
  <a href="https://metrifitness.com/download"><b>Download the app</b></a> ·
  <a href="https://metrifitness.com/tools">Calculators</a> ·
  <a href="https://metrifitness.com/docs">Guides</a> ·
  <a href="https://metrifitness.com/quiz">Knowledge check</a> ·
  <a href="https://metrifitness.com/roadmap">Roadmap</a>
  <br />
  <a href="https://github.com/Ricwolf19/metri-mobile">Mobile app repo</a> ·
  <a href="https://metrifitness.com/contact">Contact</a> ·
  <a href="https://github.com/Ricwolf19/metri-web/issues">Issues</a>
</p>

<p align="center">
  <a href="https://metrifitness.com"><img src="./docs/screenshots/landing-en.webp" alt="The metrifitness.com home page: Track. Progress. Evolve." width="960" /></a>
</p>

## What is Metri

Metri is an open-source fitness toolkit in two halves. **[metrifitness.com](https://metrifitness.com)**
is for learning and planning: calculators, short sourced guides, exercise and food libraries, a
knowledge check and a roadmap, all free, with no sign-up and no ads. **The Metri app** is for doing: an offline-first
Android tracker for your program, every set, your food and your body check-ins. One optional,
free account works on both.

## Two repos, one product

| Repo                                                                 | What lives there                                                                                                                                                                               |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[metrifitness.com](https://github.com/Ricwolf19/metri-web)** (this one) | The website (calculators, guides, glossary, knowledge check, roadmap), the knowledge base the app's guides are generated from, accounts, the Premium sync API, the release feed and its emails |
| **[metri](https://github.com/Ricwolf19/metri-mobile)**                      | The offline-first Android app (Expo, React Native): programs, logging, metrics, food diary and body log on on-device SQLite, export and import, and the release pipeline                       |

The app signs in here and shares the sync protocol, the release feed, the calculator math and the
guides with this repo: [docs/two-repos.md](./docs/two-repos.md) says which changes need both.

## Features

### On the web

- **Calculators**: TDEE, macros, 1RM, body fat, FFMI, plates, heart-rate zones and more.
  Metric or imperial, a side-by-side compare mode, and the inputs live in the URL, so every
  result is a link you can share. Same formulas as the app, so both quote the same number.
- **Guides and glossary**: short guides, each citing its sources and linking
  the calculator that puts it to work. Highlighted terms open the glossary.
- **Exercise and food libraries**: every exercise the app knows with its muscles and cues, and
  thousands of foods from USDA and Open Food Facts with their labels.
- **Training programs and warm-ups**: the app's built-in plans for the gym and for home, whole, to
  read or keep as a PDF, a spreadsheet, CSV or Markdown.
- **Knowledge check**: questions across nutrition, training, body composition and the fundamentals,
  every answer explained, then a map of what to read next.
- **Roadmap**: a short diagnostic returns your phase (cut, maintain, recomp or bulk), your pace and
  the steps in order, each linking the guide or calculator that does the work.
- **Optional free account**: email and password, or Google or GitHub. It keeps your saved
  calculations, pinned favorites, quiz attempts and roadmap, and prefills the calculators.
- **Premium body and training map**: your weight trend, tape and a muscle map, exportable as
  CSV, Excel or PDF, read from what the app synced. Sync is a Premium feature and a work in
  progress, **paused for now**; Premium itself is free and not open to requests yet.
- **Emails, only these**: account emails, one email per app release (one-click opt-out), and two you
  turn on yourself: a monthly one (a report with a PDF for Premium, tips for everyone else) and
  occasional news about Metri.
- **Everywhere**: English and Spanish with localized URLs, installable as a PWA, `⌘K` / `Ctrl K` search.

### In the app

<p align="center">
  <img src="./docs/screenshots/app-tour-en.webp" alt="The app tour on metrifitness.com: the workout screen beside the 'Follow a program, log every set' step" width="960" />
</p>

- **Four tabs**: Home (your day), Train (programs, the workout with its rest timer and load
  sheet, history), Metrics (a muscle map, lift trends, weigh-ins next to the tape) and Nutrition
  (food and water against your phase, weekly reports).
- **Offline-first**: the data lives on the phone. Local mode runs every feature with no account,
  and **export and import need no account**, ever.
- **Health Connect, read only**: steps, active energy and sleep are read live, never stored.
- **The same guides and calculators** as metrifitness.com, offline, in English and Spanish.

Details, stack and build instructions: **[Ricwolf19/metri-mobile](https://github.com/Ricwolf19/metri-mobile)**.

## Download

<a href="https://metrifitness.com/download"><img src="./docs/screenshots/download-en.webp" alt="The download page: Try the Metri beta, with the APK button and the version" width="960" /></a>

- **Android (beta, 8.0 or newer)**: get the APK from **[metrifitness.com/download](https://metrifitness.com/download)**.
  On a computer, scan the QR code to open it on your phone. Every version is a tagged release on
  [Ricwolf19/metri-mobile](https://github.com/Ricwolf19/metri-mobile/releases) with its SHA-256, and the app
  updates itself between builds.
- **Local mode**: start without an account. Everything stays on your phone, and you can export
  it and import it back at any time. Create the account later and the app keeps what you logged.
- **iOS**: not available yet.
- **The web**: nothing to install. Open [metrifitness.com](https://metrifitness.com), or install it as an app
  from your browser.

## Screenshots

<table>
  <tr>
    <td width="50%"><a href="https://metrifitness.com/tools/tdee-calculator"><img src="./docs/screenshots/calculator-en.webp" alt="The TDEE calculator with a result and its inputs" /></a><br /><sub>A calculator: result first, inputs in the URL</sub></td>
    <td width="50%"><a href="https://metrifitness.com/docs/choosing-your-phase"><img src="./docs/screenshots/guide-en.webp" alt="The guide 'Cut, bulk or maintain?'" /></a><br /><sub>A guide, with its sections and sources</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://metrifitness.com/quiz"><img src="./docs/screenshots/quiz-en.webp" alt="The knowledge check intro" /></a><br /><sub>The knowledge check</sub></td>
    <td width="50%"><a href="https://metrifitness.com/roadmap"><img src="./docs/screenshots/roadmap-en.webp" alt="The roadmap intro" /></a><br /><sub>The roadmap</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="./docs/screenshots/command-palette-en.webp" alt="The search palette with 'fat' typed: the Body Fat calculator and two guides" width="50%" /><br /><sub>Search calculators and guides from any page: ⌘K / Ctrl K</sub></td>
  </tr>
</table>

<p align="center">
  <img src="./docs/screenshots/phone-landing-en.webp" alt="The home page on a phone" width="30%" />
  &nbsp;
  <img src="./docs/screenshots/phone-calculator-en.webp" alt="The TDEE calculator on a phone" width="30%" />
  &nbsp;
  <img src="./docs/screenshots/phone-roadmap-en.webp" alt="The roadmap on a phone" width="30%" />
</p>

## For developers

**Stack**: Next.js 16 (App Router, React 19) · TypeScript · Tailwind CSS v4 · MDX ·
Drizzle + Neon Postgres · Better Auth · Bun · deployed on Vercel.

```bash
git clone https://github.com/Ricwolf19/metri-web.git
cd metri-web
bun install
cp .env.example .env   # optional: calculators and guides need no keys
bun run dev            # http://localhost:3000
bun run verify         # format, lint, typecheck, tests, circular deps, build
```

The calculators, guides and libraries are bundled content, so the site runs with no database. Each
other layer switches on with its keys, documented in [`.env.example`](./.env.example).

- **[docs/development.md](./docs/development.md)**: setting up photo storage and the README's screenshots.
- **[AGENTS.md](./AGENTS.md)**: the conventions, and the map to every doc in [`docs/`](./docs).
- **[GLOSSARY.md](./GLOSSARY.md)** and **[docs/adr](./docs/adr)**: the words we use, and why the big
  technical choices were made.
- **[docs/two-repos.md](./docs/two-repos.md)** and **[docs/sync.md](./docs/sync.md)**: what this repo
  shares with the app.

## Contributing

Bug reports and ideas are welcome: website issues
[here](https://github.com/Ricwolf19/metri-web/issues), app issues on
[Ricwolf19/metri-mobile](https://github.com/Ricwolf19/metri-mobile/issues). For a pull request, read
[AGENTS.md](./AGENTS.md), use [Conventional Commits](https://www.conventionalcommits.org), and
make sure `bun run verify` passes.

## Privacy

No ads and no advertising profiles: PostHog and Google Analytics start only after you accept
cookies. Metri opens what Premium sync stores only to fill your own account pages, calculators and
monthly report. Details on the [privacy page](https://metrifitness.com/privacy).

## Contact

- **[metrifitness.com/contact](https://metrifitness.com/contact)**: questions, feedback and account deletion
  (with your account's email; never in a public issue).
- **GitHub issues** (bugs and ideas): [website](https://github.com/Ricwolf19/metri-web/issues) ·
  [app](https://github.com/Ricwolf19/metri-mobile/issues).

## License

[MIT](./LICENSE) © 2026 Ricardo Tapia.

The MIT licence covers the code. The packaged food data in `lib/foods/data/packaged.data.ts`
is a derivative of Open Food Facts, © Open Food Facts contributors, under the
[Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
(`lib/foods/data/ATTRIBUTION.md`).

---

<p align="center">
  Designed and created by <a href="https://ricardotapia.dev">ricardotapia.dev</a> · <a href="https://github.com/Ricwolf19">@Ricwolf19</a>
</p>
