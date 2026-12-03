import type { Explainer } from "./types";

export const OVERVIEW_EXPLAINERS = {
  "overview.users": {
    summary:
      "Every account that exists right now, verified or not, counted straight from the database.",
    detail: {
      what: "The number of Metri accounts today, whether they were made on the web or in the mobile app, verified or not, your own admin account included.",
      how: "A plain count of every row in the user table in Postgres. A deleted account is gone from it, so this is the current total, not everyone who ever signed up. The figure is cached for about a minute.",
      why: "It is the size of the audience that can save calculations, sync from the app and receive release emails. Watching it week to week tells you whether visitors are turning into accounts.",
      read: "It only rises with sign-ups and only falls when an account is deleted. For day-to-day movement use the Signups chart below; a jump with no matching traffic is worth checking in the Users list for fake sign-ups.",
      example:
        "If the card read 412 last Monday and reads 431 today with no deletions, 19 accounts were created this week, about 2.7 a day.",
    },
  },
  "overview.pageviews": {
    summary:
      "Pages opened over the last 7 days in Mexico City time, today included, as PostHog recorded them.",
    detail: {
      what: "How many pages people opened in the last week, repeats included. One person reading five guides counts five.",
      how: "PostHog counts pageview events over the last 7 calendar days in Mexico City time, including today so far, from browsers that accepted the cookie banner and don't send Do Not Track. One fires on each page load and each move to another page inside the site. One also fires whenever a page rewrites its address, which a calculator does each time its inputs settle.",
      why: "It is the quickest check that tracking works and that traffic is where you expect it. A zero or a sudden drop more often means a broken key or banner than lost visitors.",
      read: "Compare it with what this card said a week ago, not with GA4, which counts by its own rules. Today is still running, so the number is lowest just after midnight and climbs through the day.",
      example:
        "1,260 pageviews over 7 days is 180 a day. If 400 of them are on the TDEE calculator, part of that is people adjusting inputs rather than opening new pages.",
    },
  },
  "overview.errors": {
    summary:
      "Error events Sentry accepted in the last 24 hours from the website and the app together, split by project underneath.",
    detail: {
      what: "How many times something broke in the past day, on the website (browser and server) and in the mobile app together, counting every occurrence. One bug that fired 30 times counts 30, and the line under the number splits the total into Web and App.",
      how: "Sentry's usage stats for each of the two projects: error events with the accepted outcome over a rolling 24 hours ending now, not a calendar day, added together. A project that didn't answer reads as a dash in the split and is left out of the sum; events Sentry dropped for rate limits, filters or quota are left out too, and so is noise discarded before sending, like failed network requests, browser-extension errors and an offline phone's lost connections. The number is cached for up to five minutes.",
      why: "It is the first sign that a deploy or an app release broke something. The split says which side to open, and the Errors tab shows which issue it is.",
      read: "Zero is normal for a product this size, and the number turns to the warning colour as soon as it is above zero. A spike right after a release points at that release; a steady trickle is usually one old issue worth fixing.",
      example:
        "If an app update goes out at 10:00 and the card reads 85 with App 82 underneath, against a usual 0–3, the update broke something, most likely the App issue at the top of Top issues.",
    },
  },
  "overview.realtime": {
    summary: "People Google Analytics saw on the site in the last 30 minutes.",
    detail: {
      what: "How many people are on the site at about this moment, by GA4's realtime count.",
      how: "GA4's realtime report, active users, which covers the last 30 minutes across English and Spanish pages. GA4 only loads for visitors who accepted the cookie banner, so everyone else is missing. The number is cached for under a minute.",
      why: "It confirms, while it happens, that a launch, a shared post or a release email is bringing people in.",
      read: "At tens to a few hundred visitors a day, 0–3 is normal and 0 is no sign of trouble. A burst of 20 or more usually traces back to one share or email, and the Traffic tab shows where it came from.",
      example:
        "Right after a release email goes out the card may read 14, while on a quiet Sunday night it reads 0.",
    },
  },
  "overview.activeSessions": {
    summary:
      "Sign-ins that are still valid right now, one per browser or app install, counted in Postgres.",
    detail: {
      what: "How many signed-in sessions have not expired yet. A person signed in on a laptop and in the mobile app holds two.",
      how: "A count of session rows whose expiry time is still in the future. A session lasts a week and is pushed back another week when its owner returns a day or more later; signing out deletes it. The figure is cached for about a minute.",
      why: "It is a rough measure of how many accounts were used in the past week or so. Next to Registered users it shows what share of accounts are still around.",
      read: "It is not a count of people: one person can hold several sessions, and someone last seen eight days ago holds none. A rise without new sign-ups means existing accounts are coming back.",
      example:
        "With 431 accounts and 96 active sessions, if each active person averages 1.2 devices, about 80 people signed in during the last week or so.",
    },
  },
  "overview.calculations": {
    summary:
      "Every calculation signed-in people have saved to their history and not deleted, counted in Postgres.",
    detail: {
      what: "The number of calculator results saved with the Save button. Only signed-in people can save, so this is account activity, not overall calculator use.",
      how: "A count of every row in the calculation log table. A calculation removed from someone's history, or belonging to a deleted account, no longer counts, so the number can fall. It is cached for about a minute and refreshed as soon as someone saves one.",
      why: "Saving is the clearest sign someone found a result worth keeping, and it is one of the main reasons to have an account.",
      read: "Divide it by Registered users for saves per account. Set it against Calculator uses on the Behavior tab to see how often a use ends in a save.",
      example:
        "1,240 saved calculations across 431 accounts is about 2.9 saves per account.",
    },
  },
  "overview.favorites": {
    summary:
      "Every pin across all accounts, calculators and guides together, counted in Postgres.",
    detail: {
      what: "How many items people have pinned to keep at hand in their account. A pin can be a calculator or a guide.",
      how: "A count of every row in the favorites table, calculator and guide pins alike. Each account can pin an item once, unpinning removes the row, and a deleted account takes its pins with it. It is cached for about a minute and refreshed whenever someone pins or unpins.",
      why: "Pins show which tools people mean to come back to, a stronger signal than a single visit.",
      read: "A small number is normal: pinning is optional and needs an account. Pins growing faster than Registered users means existing accounts are settling in.",
      example:
        "160 pins across 431 accounts is about 0.37 per account. A week later, 175 pins against 434 accounts means 15 new pins while only 3 accounts were added.",
    },
  },
  "overview.calculationsPerDay": {
    summary:
      "Calculations saved by signed-in people on each of the last 30 days, counted in Postgres.",
    detail: {
      what: "A daily line of how many calculations were saved to account histories over the last 30 days.",
      how: "Saved calculations grouped by the day they were created, with empty days drawn as zero. These are UTC days, which begin at 6 pm Mexico City time the evening before, unlike the Mexico City days of the PostHog cards. A calculation deleted since then disappears from the day it was saved on.",
      why: "It shows whether saving is a habit or a one-off spike, and whether a change to the calculators or the Save button moved it.",
      read: "At Metri's scale most days sit at 0–5, so judge the shape across weeks, not one day. A single tall day is often one person saving many variations.",
      example:
        "If the line adds up to 90 over 30 days, that is 3 a day; a day at 14 right after a guide was shared suggests that guide sent people who wanted to keep their numbers.",
    },
  },
  "overview.signups": {
    summary:
      "New accounts created on each of the last 30 days, counted in Postgres.",
    detail: {
      what: "A daily line of account creation over the last 30 days, web and app sign-ups alike.",
      how: "Accounts grouped by the day they were created, with empty days drawn as zero. These are UTC days, which begin at 6 pm Mexico City time the evening before. An account deleted since then no longer counts on its day, so the line can be lower than Sign-ups on the Behavior tab.",
      why: "It is the most direct measure of whether the site earns accounts, and the baseline any change to sign-up should move.",
      read: "Most days at 0–2 is normal for a small site, so read the month rather than the day. Many sign-ups in one day with no traffic spike can be bots, worth checking in the Users list.",
      example:
        "Twelve sign-ups in 30 days is 0.4 a day; a day with 6 right after the release email went out is that email working.",
    },
  },
  "overview.calendar": {
    summary:
      "Pageviews for each Mexico City day of the last 12 weeks, one square per day, brighter where busier.",
    detail: {
      what: "Twelve weeks of daily pageviews laid out like a calendar: each column is a week from Monday to Sunday, each square a day.",
      how: "PostHog pageviews from browsers that accepted cookies, counted per calendar day in Mexico City time over the last 84 days, today included so far. A square's shade is its count against the busiest day, in four steps, and days with none are grey. Hover a square for its date and exact count.",
      why: "It shows the weekly rhythm at a glance, and the days a post, a release or a search change moved traffic.",
      read: "Look along the rows and columns: a weekday row that is always lighter, a week brighter than its neighbours. Because shades are relative to the busiest day, one big spike makes every other day look pale.",
      example:
        "If the peak was 410 pageviews on a release day, a day with 160 lands on the second of four steps, since 160 is 39% of 410.",
    },
  },
  "overview.hours": {
    summary:
      "Pageviews of the last 30 days by weekday and hour on the Mexico City clock, brighter where busier.",
    detail: {
      what: "A grid of seven weekdays by 24 hours that shows when in the week people use the site.",
      how: "PostHog pageviews from browsers that accepted cookies over the last 30 days, today included, each placed by its weekday and hour in Mexico City time and summed across the period. A cell's shade is its count against the busiest cell, and hovering shows the exact count. Thirty days hold five of today's and yesterday's weekdays but only four of every other weekday.",
      why: "It tells you when to publish or send an email, and when a risky deploy will reach the fewest people.",
      read: "Visitors abroad show up on the Mexico City clock, so a European evening lands in the early afternoon here. The two weekdays that appear five times run about a quarter hotter than the rest.",
      example:
        "If Tuesday at 20:00 shows 48 pageviews and the window holds four Tuesdays, that hour averages 12 pageviews each Tuesday.",
    },
  },
  "overview.topCalculators": {
    summary:
      "The calculators with the most saved results of all time, from account histories in Postgres.",
    detail: {
      what: "Which calculators signed-in people save results from most, the top 10, named by their English title.",
      how: "Every saved calculation grouped by calculator and ranked by count, all time, keeping the top 10. Saves deleted from a history or belonging to a deleted account are not counted. It is cached for about a minute and refreshed on each new save.",
      why: "It shows which tools people want to keep results from, which is where better explanations and links to related guides pay off first.",
      read: "It ranks saving, not use: a quick converter people use often but rarely save ranks low here and high in Calculators used on the Behavior tab. Bars are scaled to the top calculator.",
      example:
        "TDEE Calculator with 410 of 1,240 saves holds a third of all saves; if Body Fat Calculator has 95, TDEE results get saved about four times as often.",
    },
  },
  "overview.topPages": {
    summary:
      "The six most viewed pages of the last 30 days, by pageviews PostHog recorded from browsers that accepted cookies.",
    detail: {
      what: "The six paths that got the most pageviews in the last 30 days, with their counts.",
      how: "PostHog pageviews over the last 30 calendar days in Mexico City time, today included, grouped by path without the query string; the card shows the first 6 of a top 12. English and Spanish versions are separate rows, and admin pages count too when your own browser accepted cookies. A calculator gains a pageview each time its inputs settle, which lifts calculators against guides.",
      why: "It shows where attention actually goes, which is where an improvement reaches the most people.",
      read: "Expect the home page near the top; the order beneath it is the useful part. The longer list, with people per page and any date range, is Top pages on the Behavior tab.",
      example:
        "If /tools/tdee-calculator has 1,800 views and /docs/tdee 600, the calculator draws three times the views of its guide, though part of that gap is input changes counted as views.",
    },
  },
  "overview.topIssues": {
    summary:
      "The five unresolved Sentry issues from the website and the app that happened most in the last 14 days, with their event counts.",
    detail: {
      what: "The five open bugs that fired most often in the last two weeks across the website and the app, each with its error message, a Web or App tag, where it happened and how many times.",
      how: "Sentry's issue search for each project, limited to unresolved issues and sorted by how often they occurred over a rolling 14 days ending now; the two lists are merged and the five with the most events kept. The number on the right is that issue's event count in the period, each title links to the issue in Sentry, and a project that didn't answer is named under the list. Answers are cached for up to five minutes.",
      why: "It is the short to-do list for the whole product: fixing the top issue usually removes most of the error count.",
      read: "An issue you resolve or archive in Sentry drops off the list, and can come back if it happens again. A large count can be one person repeating the same action, so check its user count in Sentry before treating it as widespread.",
      example:
        "If the top issue has 120 events and the next four have 9 between them, fixing the first removes about 93% of these errors.",
    },
  },
} as const satisfies Record<`overview.${string}`, Explainer>;
