import type { Explainer } from "./types";

export const ERRORS_EXPLAINERS = {
  "errors.last24h": {
    summary:
      "Error events Sentry accepted from the site in the last 24 hours, whatever range is selected.",
    detail: {
      what: "How many errors the website reported to Sentry in the past 24 hours, from visitors' browsers and from the server together. It ignores the range picker, so it always shows the latest day.",
      how: "Sentry's usage statistics are asked for the project's accepted error events over the last 24 hours in hourly buckets, on Sentry's own UTC clock and from every environment that reports to it, and the buckets are added up. Accepted means Sentry stored the event, so errors dropped by its filters, rate limits or quota aren't counted, and neither are the network and browser-extension errors the site discards before sending.",
      why: "It is the first number to check after a deploy: if it jumps, something just broke. It also tells you whether a reported problem is happening right now.",
      read: "Compare it with the 14-day hint, which gives the usual daily level. Several times that level means a fresh problem; zero on a day with visitors is good, though a broken Sentry setup also reads zero.",
      example:
        "The 14-day stat says about 6 a day and this one reads 41, nearly seven times the usual. If a deploy went out this morning, open Unresolved issues and look for one last seen in the past few hours.",
    },
  },
  "errors.last14d": {
    summary:
      "Error events Sentry accepted from the site over the last 14 days, with the daily average in the hint.",
    detail: {
      what: "How many errors the website reported to Sentry over the past two weeks, from browsers and the server together. Like the 24-hour figure, it ignores the range picker.",
      how: "Sentry's usage statistics are asked for the project's accepted error events over the last 14 days in daily buckets, on Sentry's UTC clock and from every environment that reports to it, and the buckets are added up. The hint divides that total by 14 and rounds it. Errors dropped by Sentry's filters, rate limits or quota, and the noise the site discards before sending, aren't counted.",
      why: "It is your baseline: long enough to smooth out a bad hour, short enough to reflect the site as it is now. Every other error number on this tab reads against it.",
      read: "A falling total after a release means fixes landed; a rising one means new breakage or more traffic, so check visits before worrying. One noisy issue can dominate it, which Unresolved issues will show.",
      example:
        "84 errors in 14 days gives a hint of about 6 a day. If one issue accounts for 60 of them, fixing that single bug brings the site down to under 2 a day.",
    },
  },
  "errors.daily": {
    summary:
      "Error events Sentry accepted on each day of the range, up to its last 90 days, counted on Sentry's UTC clock.",
    detail: {
      what: "A line of error events per day across the selected range, with its total and peak day beside it. It covers browsers and the server together.",
      how: "Sentry's usage statistics are asked for the project's accepted error events per day over the range's last 90 days at most: a range that ends today is read as that many days up to this moment, an older one as whole UTC days. Each value lands on the UTC date Sentry gives it, so the first and last days can be partial, and days with nothing show as zero. Errors dropped by Sentry's filters, rate limits or quota, and the noise the site discards before sending, are left out.",
      why: "It shows when errors started and whether they stopped, which you can line up with deploys. A spike on a release day points at that release.",
      read: "A flat, low line is a healthy site and isolated spikes are incidents. A step up that stays up is a lasting bug, and a slow climb that follows traffic may be one small error reaching more visitors.",
      example:
        "Over 30 days the line totals 190 errors, with a peak of 72 on one day and 3–5 on the others. If that peak falls on a release date, By release shows whether that version carries the errors.",
    },
  },
  "errors.issues": {
    summary:
      "The unresolved Sentry issues seen in the range, those with the most events first, each opening in Sentry.",
    detail: {
      what: "Up to ten unresolved issues, each one error that Sentry groups however many times it happened, with its events, the users it reached and when it was last seen. The title opens the issue in Sentry, where the stack trace and every occurrence live.",
      how: "Sentry's issue search is asked for the project's unresolved issues seen during the range's last 90 days at most, sorted by event count, ten at most; resolved and ignored issues stay out even if they happened in the range. Events and Users are Sentry's own counts for that period. The site sends no account details with errors, so Users is Sentry's estimate of distinct people and can read low or zero.",
      why: "It is the to-do list: the issues at the top cause the most trouble for the most visits. Fixing the first one or two usually removes most of the error volume.",
      read: "A new title near the top after a deploy is the regression to look at first. Many events from one user is one stuck browser repeating itself, while many users means a widespread bug.",
      example:
        "Over 30 days the top issue shows 60 events from 14 users, last seen an hour ago, while Errors per day totals 150. Fixing it would remove 40% of the error volume on its own.",
    },
  },
  "errors.release": {
    summary:
      "Error events in the range split by the release of the site that sent them, the eight largest first.",
    detail: {
      what: "Which deployed version of the site the errors came from, as bars sized against the largest. A release named by a commit hash is shortened to its first seven characters.",
      how: "Sentry's event search counts the project's error events that carry a release, grouped by release and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events without a release are left out, and anything Sentry dropped or the site discarded before sending never reaches it.",
      why: "It tells you whether a deploy introduced errors or fixed them. If the newest release carries most of the errors, the latest change is the suspect.",
      read: "Older releases keep appearing while some visitors still have old pages open, so a short tail is normal. Judge a release by its errors per day live, not by its bar alone, because an older release has had more days to collect errors.",
      example:
        "a1b2c3d shows 48 errors and the release before it 12, but a1b2c3d has been live 3 days against the other's 11. That is 16 a day against about 1, so the new release broke something.",
    },
  },
  "errors.page": {
    summary:
      "Error events in the range split by the route they happened on, the eight largest first.",
    detail: {
      what: "Which page or API route the errors came from, as bars sized against the largest. Routes are the names Sentry gives them, so a page with many addresses, like the guides, usually shows as one route pattern rather than a row per address.",
      how: "Sentry's event search counts the project's error events that carry a route (Sentry's transaction name), grouped by it and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no route are left out, as is anything Sentry dropped or the site discarded before sending.",
      why: "It points at the part of the site that breaks, which is usually where the fix lives. A calculator, a guide or an API route standing out tells you where to start reading issues.",
      read: "A route near the top that also gets the most traffic may simply be busy, so weigh it against its visits. A quiet route with many errors is broken for the people who reach it.",
      example:
        "If an API route shows 40 errors and the guides route 8, the server side is the problem even though far more people read guides. Open Unresolved issues and look for the one whose location names that API route.",
    },
  },
  "errors.browser": {
    summary:
      "Error events in the range split by the browser that reported them, the eight largest first.",
    detail: {
      what: "Which browsers the errors came from, such as Chrome, Safari or Firefox, as bars sized against the largest. Only events that carry a browser name are counted.",
      how: "Sentry's event search counts the project's error events that have a browser name, grouped by it and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no browser, and anything Sentry dropped or the site discarded before sending, are left out.",
      why: "A bug that only one browser hits shows up here as that browser taking far more than its share. Safari standing out, for example, points at a WebKit quirk worth checking on a real iPhone.",
      read: "The bars roughly follow how many visitors use each browser, so weigh them against that before reading anything into them. A browser well above its share of visitors is the signal.",
      example:
        "Safari shows 52 errors and Chrome 30, while Chrome brings three times as many visitors. Per visitor, Safari errs over five times as often as Chrome, so check its top issue on an iPhone before the next release.",
    },
  },
  "errors.os": {
    summary:
      "Error events in the range split by the operating system that reported them, the eight largest first.",
    detail: {
      what: "Which operating systems the errors came from, such as Android, iOS, Windows or macOS, as bars sized against the largest. Only events that carry a system name are counted.",
      how: "Sentry's event search counts the project's error events that have an operating system name, grouped by it and sorted by count, for the range's last 90 days at most, and keeps the top eight. Events with no system, and anything Sentry dropped or the site discarded before sending, are left out.",
      why: "It separates phone problems from computer ones, which often have different causes: touch and small screens on one side, wide layouts and browser extensions on the other. That tells you which device to test on first.",
      read: "The bars roughly follow how many visitors use each system, so weigh them against that first. A system far above its share of visitors is the signal.",
      example:
        "iOS shows 45 errors and Android 15, while both bring about as many visitors, so iOS errs three times as often. Every browser on iOS runs on Safari's engine, so the By browser card and an iPhone are the next stops.",
    },
  },
} as const satisfies Record<`errors.${string}`, Explainer>;
